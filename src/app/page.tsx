import { Suspense } from "react";
import { GAMES } from "@/lib/games";
import { getMatches, hasApiToken } from "@/lib/pandascore";
import { getStartggMatches, type StartggGameSlug } from "@/lib/startgg";
import { getBigMatchesToday } from "@/lib/featured";
import type { Match } from "@/lib/types";
import {
  parseDateParam,
  parseOffset,
  parseViewMode,
  rangeFor,
} from "@/lib/range";
import BigMatchGrid, { type BigMatchItem } from "@/components/BigMatchGrid";
import HomeOverview from "@/components/HomeOverview";
import ViewTabs from "@/components/ViewTabs";

// ホームのカード(MatchRow/TournamentGroups/MonthSummaryList)が実際に読む
// フィールドだけを残して、クライアントへ送るRSCペイロードを削る。PandaScore
// の生レスポンスはvideogame/modified_at/games詳細など未使用フィールドを
// 多数含み、Match型にキャストしても実行時にはそのまま残っているため、
// ここで明示的にオブジェクトを再構築して切り落とす(2026-11-27、ホームの
// RSCペイロードが1.1MB・97%がMatchデータになっていた問題への対応)。
function toLeanMatch(m: Match): Match {
  return {
    id: m.id,
    name: "",
    status: m.status,
    begin_at: m.begin_at,
    number_of_games: m.number_of_games,
    league: {
      id: m.league.id,
      name: m.league.name,
      image_url: m.league.image_url,
    },
    serie: { id: m.serie.id, full_name: m.serie.full_name },
    tournament: {
      id: m.tournament.id,
      name: m.tournament.name,
      tier: m.tournament.tier,
    },
    opponents: m.opponents.map((o) => ({
      opponent: o.opponent
        ? {
            id: o.opponent.id,
            name: o.opponent.name,
            acronym: o.opponent.acronym,
            image_url: o.opponent.image_url,
          }
        : null,
    })) as Match["opponents"],
    results: m.results.map((r) => ({ team_id: r.team_id, score: r.score })),
    winner_id: m.winner_id,
    streams_list: m.streams_list.map((s) => ({
      main: s.main,
      official: s.official,
      language: s.language,
      raw_url: s.raw_url,
    })),
  };
}

// 総合ホーム: 全ゲームの試合をサーバー側でまとめて取得し、
// どのゲームを表示するか(フォロー)はクライアント側で絞り込む。
// ゲームページと同じく Day(カレンダー付き)/Week/Month で期間を切り替えられる。
//
// データ取得(12ゲーム分の並列フェッチ)は Suspense で分離し、シェル(見出し・
// タブ)を即座に送信してからストリーミングする。5分ISRキャッシュが切れた
// 直後の訪問者でも初期表示が固まらないようにするため(Core Web Vitals対策)。

interface Props {
  searchParams: Promise<{ view?: string; o?: string; d?: string }>;
}

async function HomeMatchData({
  view,
  offset,
  dateStr,
}: {
  view: ReturnType<typeof parseViewMode>;
  offset: number;
  dateStr: string | null;
}) {
  const { from, to } = rangeFor(view, offset, dateStr);
  // eventsOnlyタイトルはPandaScore非対応なのでフェッチしない(ホーム側で大会一覧を出す)
  const perGame = await Promise.all(
    GAMES.filter((g) => !g.eventsOnly).map(async (g) => ({
      slug: g.slug,
      matches: (
        await (g.liveSource === "startgg"
          ? getStartggMatches(g.slug as StartggGameSlug, from, to)
          : getMatches(g.slug, from, to)
        ).catch(() => [])
      ).map(toLeanMatch),
    }))
  );

  return (
    <HomeOverview
      perGame={perGame}
      view={view}
      offset={offset}
      selectedDate={dateStr}
    />
  );
}

async function BigMatchSection() {
  const big = await getBigMatchesToday();
  const items: BigMatchItem[] = big.map(({ match, game }) => ({
    match,
    gameSlug: game.slug,
    gameName: game.name,
    gameShort: game.short,
    gameLogo: game.logo ?? null,
    gameLogoFixedColor: game.logoFixedColor,
    accent: game.accent,
  }));
  return <BigMatchGrid items={items} />;
}

function HomeSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-28 animate-pulse rounded-xl bg-surface" />
      ))}
    </div>
  );
}

export default async function Home({ searchParams }: Props) {
  const sp = await searchParams;
  const view = parseViewMode(sp.view);
  const offset = parseOffset(sp.o);
  const dateStr = parseDateParam(sp.d);

  return (
    <div>
      <Suspense fallback={null}>
        <BigMatchSection />
      </Suspense>
      {/* 検索エンジン向けのサーバー描画テキスト。データ取得を待たず即座に送信される */}
      <div className="mb-3">
        <h1 className="text-lg font-bold">Esports Schedules & Results</h1>
        <p className="mt-0.5 text-xs text-muted">
          Every esports match in one place — VALORANT, League of Legends, CS2,
          Dota 2 and {GAMES.length - 4} more games, in your local timezone.
        </p>
      </div>
      {!hasApiToken() && (
        <p className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          サンプルデータを表示中 — <code>.env.local</code> に{" "}
          <code>PANDASCORE_TOKEN</code> を設定すると実データに切り替わります
        </p>
      )}
      <ViewTabs basePath="/" view={view} />
      <Suspense fallback={<HomeSkeleton />}>
        <HomeMatchData view={view} offset={offset} dateStr={dateStr} />
      </Suspense>
    </div>
  );
}
