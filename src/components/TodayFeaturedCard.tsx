"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { localeTag, useT } from "@/lib/i18n";
import { useTimezone } from "@/lib/timezone";
import type { Match, Team } from "@/lib/types";
import { useLanguage } from "@/lib/follow";

// ホーム最上部の「今日の注目」カード(単一試合、新規)。選定ロジックは
// lib/featured.tsのgetTodayFeaturedMatch()側(ライブ中→日本チーム出場→
// 大会tier→一番早い試合の優先順)。このカードに出た試合も、下の通常の
// 大会別一覧からは消さない(単なる強調表示であって絞り込みではないため)。
// 2026-12-20、3色(オレンジ×ライム×白黒)の配色リニューアルで追加

export interface TodayFeaturedItem {
  match: Match;
  gameSlug: string;
  gameName: string;
}

function MatchTime({ iso }: { iso: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { lang } = useLanguage();
  const { resolvedTz } = useTimezone();
  if (!mounted) return <span aria-hidden>--:--</span>;
  return (
    <>
      {new Intl.DateTimeFormat(localeTag(lang), {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: resolvedTz,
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
        className="h-16 w-16 shrink-0 rounded-[18px] bg-on-accent object-contain p-2.5"
      />
    );
  }
  return (
    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[18px] bg-on-accent text-sm font-bold text-white">
      {team ? (team.acronym ?? team.name).slice(0, 3).toUpperCase() : "?"}
    </span>
  );
}

export default function TodayFeaturedCard({
  item,
}: {
  item: TodayFeaturedItem | null;
}) {
  const t = useT();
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
      className="mb-5 block rounded-[22px] bg-accent p-[18px]"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="shrink-0 rounded-full bg-live px-2.5 py-1 text-[11px] font-bold text-on-live">
          {t("todaysPick")}
        </span>
        <span className="truncate text-xs font-bold text-on-accent">{eventName}</span>
      </div>
      <div className="flex items-center justify-center gap-4 px-1">
        <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
          <TeamLogo team={teamA} />
          <span className="max-w-full truncate text-[15px] font-black text-on-accent">
            {teamA?.name ?? "TBD"}
          </span>
        </div>
        <div className="shrink-0 text-center">
          {running ? (
            <span className="inline-flex items-center rounded-lg bg-live px-2.5 py-1.5 text-base font-black text-on-live">
              LIVE
            </span>
          ) : (
            <span className="text-[40px] font-black leading-none tabular-nums text-white">
              {finished
                ? `${scoreA ?? 0}–${scoreB ?? 0}`
                : m.begin_at
                  ? <MatchTime iso={m.begin_at} />
                  : "TBD"}
            </span>
          )}
          <span className="mt-1.5 block text-[10px] text-on-accent">
            BO{m.number_of_games}
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
          <TeamLogo team={teamB} />
          <span className="max-w-full truncate text-[15px] font-black text-on-accent">
            {teamB?.name ?? "TBD"}
          </span>
        </div>
      </div>
      <span className="mt-4 flex h-12 items-center justify-center gap-1.5 rounded-xl bg-on-accent text-sm font-black text-live">
        {t("viewMatch")}
      </span>
    </Link>
  );
}
