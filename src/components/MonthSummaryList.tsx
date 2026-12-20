"use client";

import Link from "next/link";
import { toZoned } from "@/lib/date";
import { useLanguage } from "@/lib/follow";
import { localeTag, useT } from "@/lib/i18n";
import { leaguePriority, matchesRegion } from "@/lib/popularity";
import { useTimezone } from "@/lib/timezone";
import type { Match } from "@/lib/types";

// 指定期間内の大会全体(シリーズ)単位のサマリー一覧。
// Monthビュー(ゲームページ/ホーム)で共用する。

interface TournamentSummary {
  key: string;
  serieId: number;
  label: string;
  image: string | null;
  priority: number;
  regional: boolean;
  first: number;
  last: number;
  count: number;
  hasLive: boolean;
  allFinished: boolean;
}

export default function MonthSummaryList({
  matches,
  gameSlug,
  rangeStart,
  rangeEnd,
  emptyText,
}: {
  matches: Match[];
  gameSlug: string;
  rangeStart: number;
  rangeEnd: number;
  emptyText?: string;
}) {
  const { lang } = useLanguage();
  const { resolvedTz } = useTimezone();
  const t = useT();
  const dateFormat = new Intl.DateTimeFormat(localeTag(lang), {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

  const summaryMap = new Map<string, TournamentSummary>();
  for (const m of matches) {
    if (!m.begin_at || !m.league || !m.serie) continue;
    const ts = toZoned(new Date(m.begin_at), resolvedTz).getTime();
    if (ts < rangeStart || ts >= rangeEnd) continue;
    const key = `${m.league.id}:${m.serie.id}`;
    let s = summaryMap.get(key);
    if (!s) {
      const eventName = `${m.league.name} ${m.serie.full_name ?? ""}`.trim();
      s = {
        key,
        serieId: m.serie.id,
        label: eventName,
        image: m.league.image_url,
        priority: leaguePriority(gameSlug, eventName, m.tournament?.tier, lang),
        regional: matchesRegion(eventName, lang),
        first: ts,
        last: ts,
        count: 0,
        hasLive: false,
        allFinished: true,
      };
      summaryMap.set(key, s);
    }
    s.first = Math.min(s.first, ts);
    s.last = Math.max(s.last, ts);
    s.count += 1;
    if (m.status === "running") s.hasLive = true;
    if (m.status !== "finished" && m.status !== "canceled") s.allFinished = false;
  }
  const summaries = [...summaryMap.values()].sort(
    (a, b) => a.priority - b.priority || a.first - b.first
  );

  if (summaries.length === 0) {
    return (
      <p className="rounded-xl border border-border-subtle bg-surface px-4 py-10 text-center text-sm text-muted">
        {emptyText ?? t("noTournamentsThisMonth")}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {summaries.map((s) => (
        <Link
          key={s.key}
          href={`/${gameSlug}/event/${s.serieId}`}
          className="flex items-center gap-3 rounded-xl border border-border-subtle bg-surface px-4 py-3 transition-colors hover:bg-surface-hover"
        >
          {s.image ? (
            // eslint-disable-next-line @next/next/no-img-element -- 外部CDNのリーグロゴ
            <img src={s.image} alt="" className="h-10 w-10 shrink-0 object-contain" />
          ) : (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-hover text-xs font-bold text-muted">
              {s.label.slice(0, 2).toUpperCase()}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
              <span className="truncate">{s.label}</span>
              {s.regional && (
                <span
                  className="shrink-0 rounded-full bg-brand/15 px-1.5 py-0.5 text-[10px] font-bold text-brand"
                  title={t("regionalPin")}
                >
                  📍
                </span>
              )}
            </p>
            <p className="text-xs text-muted">
              {dateFormat.format(s.first)}
              {s.first !== s.last && ` – ${dateFormat.format(s.last)}`}
              {` · ${s.count === 1 ? t("matchCountOne", { n: s.count }) : t("matchCountOther", { n: s.count })}`}
            </p>
          </div>
          {s.hasLive ? (
            <span className="inline-flex shrink-0 items-center rounded px-1.5 py-0.5 text-[10px] font-black text-on-live bg-live">
              LIVE
            </span>
          ) : (
            <span className="shrink-0 text-xs text-muted">
              {s.allFinished ? t("finished") : "›"}
            </span>
          )}
        </Link>
      ))}
    </div>
  );
}
