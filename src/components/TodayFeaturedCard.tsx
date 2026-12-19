"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Match, Team } from "@/lib/types";

// ホーム最上部の「今日の注目」カード(単一試合、新規)。選定ロジックは
// lib/featured.tsのgetTodayFeaturedMatch()側(ライブ中→日本チーム出場→
// 大会tier→一番早い試合の優先順)。このカードに出た試合も、下の通常の
// 大会別一覧からは消さない(単なる強調表示であって絞り込みではないため)。
// 2026-12-20、藍×朱の配色リニューアルで追加

export interface TodayFeaturedItem {
  match: Match;
  gameSlug: string;
  gameName: string;
}

function MatchTime({ iso }: { iso: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <span aria-hidden>--:--</span>;
  return (
    <>
      {new Intl.DateTimeFormat(undefined, {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date(iso))}
    </>
  );
}

function TeamLogo({ team }: { team: Team | null }) {
  if (team?.image_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- 外部CDNのチームロゴ
      <img
        src={team.image_url}
        alt=""
        className="h-16 w-16 shrink-0 rounded-xl bg-surface-2 object-contain p-2.5"
      />
    );
  }
  return (
    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-sm font-bold text-muted">
      {team ? (team.acronym ?? team.name).slice(0, 3).toUpperCase() : "?"}
    </span>
  );
}

export default function TodayFeaturedCard({
  item,
}: {
  item: TodayFeaturedItem | null;
}) {
  if (!item) return null;
  const { match: m, gameSlug, gameName } = item;
  const teamA = m.opponents[0]?.opponent ?? null;
  const teamB = m.opponents[1]?.opponent ?? null;
  const running = m.status === "running";
  const finished = m.status === "finished";
  const scoreOf = (team: typeof teamA) =>
    team ? (m.results.find((r) => r.team_id === team.id)?.score ?? null) : null;
  const scoreA = scoreOf(teamA);
  const scoreB = scoreOf(teamB);
  const eventName =
    `${m.league?.name ?? ""} ${m.tournament?.name ?? ""}`.trim() || gameName;

  return (
    <Link
      href={`/${gameSlug}/match/${m.id}`}
      className="mb-5 block rounded-[20px] border-[1.5px] border-accent bg-featured p-4"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-accent-text">
          今日の注目
        </span>
        <span className="truncate text-xs text-muted">{eventName}</span>
      </div>
      <div className="flex items-center justify-center gap-4 px-1">
        <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
          <TeamLogo team={teamA} />
          <span className="max-w-full truncate text-sm font-semibold">
            {teamA?.name ?? "TBD"}
          </span>
        </div>
        <div className="shrink-0 text-center">
          {running ? (
            <span className="inline-flex items-center rounded-lg bg-live px-2.5 py-1.5 text-base font-black text-white">
              LIVE
            </span>
          ) : (
            <span className="text-[34px] font-black leading-none tabular-nums">
              {finished
                ? `${scoreA ?? 0}–${scoreB ?? 0}`
                : m.begin_at
                  ? <MatchTime iso={m.begin_at} />
                  : "TBD"}
            </span>
          )}
          <span className="mt-1.5 block text-[10px] text-muted">
            BO{m.number_of_games}
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
          <TeamLogo team={teamB} />
          <span className="max-w-full truncate text-sm font-semibold">
            {teamB?.name ?? "TBD"}
          </span>
        </div>
      </div>
      <span className="mt-4 flex h-[46px] items-center justify-center rounded-xl bg-accent text-sm font-bold text-accent-text">
        試合ページを見る
      </span>
    </Link>
  );
}
