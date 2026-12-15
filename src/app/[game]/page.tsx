import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGame } from "@/lib/games";
import { getMatches, getPastMatches, getUpcomingMatches, hasApiToken } from "@/lib/pandascore";
import { getStartggMatches, type StartggGameSlug } from "@/lib/startgg";
import {
  parseDateParam,
  parseOffset,
  parseViewMode,
  rangeFor,
} from "@/lib/range";
import { eventsForGame } from "@/lib/manual-events";
import { getGameDescription } from "@/lib/game-descriptions";
import { topEventNames } from "@/lib/seo";
import type { Match } from "@/lib/types";
import EventList from "@/components/EventList";
import MatchList from "@/components/MatchList";
import MonthOverview from "@/components/MonthOverview";
import ViewTabs from "@/components/ViewTabs";
import WeekSchedule from "@/components/WeekSchedule";

const WIDE_WINDOW_MS = 60 * 86_400_000; // start.gg採用タイトルのフォールバック用(前後60日)

// searchParams を読むのでこのページは毎リクエスト描画になるが、
// PandaScore への実リクエストは pandascore.ts 側の fetch キャッシュ(5分)で抑えられる。
// (force-dynamic を付けると fetch キャッシュまで無効化されるので付けないこと)

interface Props {
  params: Promise<{ game: string }>;
  searchParams: Promise<{ view?: string; o?: string; d?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params;
  const config = getGame(game);
  return {
    title: config
      ? `${config.name} Schedules & Results — eMATCH BOARD`
      : "eMATCH BOARD",
    description: config
      ? `${config.name} esports schedule: upcoming matches, live scores, results, tournament brackets and team rosters — all shown in your local timezone.`
      : undefined,
    // view/o/dのクエリ違いは同じページの別表示なので、正規URLはベースパスに統一する
    alternates: { canonical: `/${game}` },
  };
}

export default async function GamePage({ params, searchParams }: Props) {
  const [{ game }, sp] = await Promise.all([params, searchParams]);
  const config = getGame(game);
  if (!config) notFound();

  // バトロワ系など試合データが無いタイトルは、大会スケジュールのみ表示
  if (config.eventsOnly) {
    return (
      <div>
        <h1 className="mb-1 text-lg font-bold">{config.name} — Major Events</h1>
        <p className="mb-4 text-xs text-muted">
          Match-level data isn&apos;t available for this title yet. Major
          tournament schedule below.
        </p>
        <EventList events={eventsForGame(config.slug)} />
      </div>
    );
  }

  const view = parseViewMode(sp.view);
  const offset = parseOffset(sp.o);
  const dateStr = parseDateParam(sp.d);

  const { from, to } = rangeFor(view, offset, dateStr);
  const matches =
    config.liveSource === "startgg"
      ? await getStartggMatches(config.slug as StartggGameSlug, from, to)
      : await getMatches(config.slug, from, to);
  const basePath = `/${config.slug}`;
  const topEvents = topEventNames(matches, config.slug);
  const description = getGameDescription(config.slug);

  // Dayビューで当日の試合が0件の時に備え、「次の試合」「直近の結果」を
  // 常に用意しておく(当日が空かどうかはユーザーのタイムゾーンで決まるため
  // クライアント側=MatchListでしか判定できない。詳細はlib/pandascore.tsの
  // SCHEDULE_FALLBACK_LIMIT付近のコメント参照)
  let upcoming: Match[] = [];
  let recent: Match[] = [];
  if (view === "day") {
    if (config.liveSource === "startgg") {
      const wideFrom = new Date(Date.now() - WIDE_WINDOW_MS);
      const wideTo = new Date(Date.now() + WIDE_WINDOW_MS);
      const wide = await getStartggMatches(
        config.slug as StartggGameSlug,
        wideFrom,
        wideTo
      ).catch(() => [] as Match[]);
      const now = Date.now();
      upcoming = wide
        .filter((m) => m.begin_at && Date.parse(m.begin_at) > now)
        .sort((a, b) => Date.parse(a.begin_at!) - Date.parse(b.begin_at!))
        .slice(0, 10);
      recent = wide
        .filter((m) => m.begin_at && Date.parse(m.begin_at) <= now)
        .sort((a, b) => Date.parse(b.begin_at!) - Date.parse(a.begin_at!))
        .slice(0, 10);
    } else {
      [upcoming, recent] = await Promise.all([
        getUpcomingMatches(config.slug),
        getPastMatches(config.slug),
      ]);
    }
  }

  return (
    <div>
      {/* 検索エンジン向けのサーバー描画テキスト(リスト本体はクライアント描画のため) */}
      <div className="mb-3 flex items-center gap-3">
        {config.logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- 自前ホストのロゴ画像(public/game-logos)
          <img
            src={config.logo}
            alt=""
            className={`h-9 w-9 shrink-0 object-contain ${config.logoFixedColor ? "" : "game-logo-auto"}`}
          />
        ) : (
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold"
            style={{ backgroundColor: `${config.accent}22`, color: config.accent }}
          >
            {config.short}
          </span>
        )}
        <div>
          <h1 className="text-lg font-bold">
            {config.name} Esports Schedule & Results
          </h1>
          <p className="mt-0.5 text-xs text-muted">
            Upcoming {config.name} matches, live scores, brackets and standings —
            in your local timezone.
            {topEvents.length > 0 && ` Now on: ${topEvents.join(" · ")}.`}
          </p>
        </div>
      </div>
      {description && (
        <div className="mb-4 rounded-xl border border-border-subtle bg-surface px-4 py-3 text-xs leading-relaxed text-muted">
          <p lang="ja">{description.ja}</p>
          <p lang="en" className="mt-1">
            {description.en}
          </p>
        </div>
      )}
      {config.liveSource !== "startgg" && !hasApiToken() && (
        <p className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          サンプルデータを表示中 — <code>.env.local</code> に{" "}
          <code>PANDASCORE_TOKEN</code> を設定すると実データに切り替わります
        </p>
      )}
      <ViewTabs basePath={basePath} view={view} />
      {view === "day" && (
        <MatchList
          matches={matches}
          gameSlug={config.slug}
          basePath={basePath}
          selectedDate={dateStr}
          upcoming={upcoming}
          recent={recent}
        />
      )}
      {view === "week" && (
        <WeekSchedule matches={matches} gameSlug={config.slug} offset={offset} />
      )}
      {view === "month" && (
        <MonthOverview matches={matches} gameSlug={config.slug} offset={offset} />
      )}
    </div>
  );
}
