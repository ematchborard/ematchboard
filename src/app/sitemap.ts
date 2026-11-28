import type { MetadataRoute } from "next";
import { GAMES } from "@/lib/games";
import { getMatchesWithStatus, kvCache } from "@/lib/pandascore";
import { getStartggMatches, type StartggGameSlug } from "@/lib/startgg";
import type { Match } from "@/lib/types";

// サイトマップ。固定ページに加えて「直近1週間〜今後1ヶ月に試合がある大会ページ」を
// 動的に載せる(プログラマティックSEOの本体: 大会名での検索流入の入口になる)。
// 1時間ごとに再生成。日付は日単位に丸めてAPIキャッシュのキーを安定させる。

const BASE = process.env.SITE_URL ?? "https://ematchboard.com";
const DAY_MS = 86_400_000;

export const revalidate = 3600;

// PandaScoreが枯渇している間にsitemapを再生成すると、取得できたゲームの分だけ
// イベントURLが縮退してしまう(2026-11-29発覚: 46件→1件)。Googlebotがちょうど
// その縮退タイミングに巡回すると大量のURLが一時的にsitemapから消えて見える。
// そのためゲームごとの直前成功分をKVに保存し、今回失敗したゲームだけ前回値で
// 埋める(today-snapshot.tsと同じ「失敗した項目だけ前回値を残す」方針)。
// Cache API(拠点ごと)ではなくKVを使うのは、sitemapはキーが1つだけで書き込み
// 頻度もrevalidate(1時間)に比例するだけなので、2026-10-22にKVの書き込み上限
// (1,000回/日)を枯渇させた「ページ数×アクセス数」のケースとは事情が異なるため
// (詳細はlib/pandascore.tsのSTALE_TTL_SEC付近のコメント参照)
const SITEMAP_EVENTS_KV_KEY = "sitemap-events:v1";
const SITEMAP_EVENTS_TTL_SEC = 30 * 24 * 60 * 60;

interface SitemapEventsSnapshot {
  perGame: Record<string, number[]>;
}

function uniqueSerieIds(matches: Match[]): number[] {
  return [...new Set(matches.filter((m) => m.serie).map((m) => m.serie.id))];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: BASE, changeFrequency: "hourly", priority: 1 },
    { url: `${BASE}/ewc`, changeFrequency: "hourly", priority: 0.95 },
    ...GAMES.map((g) => ({
      url: `${BASE}/${g.slug}`,
      changeFrequency: "hourly" as const,
      priority: 0.9,
    })),
    { url: `${BASE}/about`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${BASE}/contact`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${BASE}/privacy`, changeFrequency: "yearly", priority: 0.1 },
  ];

  const todayUtc = Math.floor(Date.now() / DAY_MS) * DAY_MS;
  const from = new Date(todayUtc - 7 * DAY_MS);
  const to = new Date(todayUtc + 30 * DAY_MS);

  const kv = await kvCache();
  const previous = kv
    ? await kv.get<SitemapEventsSnapshot>(SITEMAP_EVENTS_KV_KEY, "json")
    : null;

  // 直列だと12ゲーム分の往復が積み重なりビルド時のタイムアウト(60秒)を
  // 超えることがあるため並列で取得する
  const perGame = await Promise.all(
    GAMES.filter((g) => !g.eventsOnly).map(async (g) => {
      if (g.liveSource === "startgg") {
        // start.ggはPandaScoreと無関係の別API(枯渇の対象外)なので、
        // 既存のstale fallback任せでよい
        const matches = await getStartggMatches(g.slug as StartggGameSlug, from, to).catch(
          () => [] as Match[]
        );
        return { slug: g.slug, serieIds: uniqueSerieIds(matches), ok: true };
      }
      const { matches, ok } = await getMatchesWithStatus(g.slug, from, to);
      return { slug: g.slug, serieIds: uniqueSerieIds(matches), ok };
    })
  );

  const merged: Record<string, number[]> = {};
  for (const { slug, serieIds, ok } of perGame) {
    merged[slug] = ok ? serieIds : previous?.perGame[slug] ?? [];
  }

  if (kv) {
    await kv.put(SITEMAP_EVENTS_KV_KEY, JSON.stringify({ perGame: merged }), {
      expirationTtl: SITEMAP_EVENTS_TTL_SEC,
    });
  }

  for (const g of GAMES.filter((g) => !g.eventsOnly)) {
    for (const id of merged[g.slug] ?? []) {
      entries.push({
        url: `${BASE}/${g.slug}/event/${id}`,
        changeFrequency: "daily",
        priority: 0.7,
      });
    }
  }

  return entries;
}
