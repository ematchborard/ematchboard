"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/follow";
import { localeTag, useT } from "@/lib/i18n";
import { useTimezone } from "@/lib/timezone";
import type { Match } from "@/lib/types";
import MonthSummaryList from "./MonthSummaryList";
import PeriodNav from "./PeriodNav";

// ゲームページのMonthビュー: その月に試合がある大会全体(シリーズ)の一覧を ‹ › で月送り。

export default function MonthOverview({
  matches,
  gameSlug,
  offset,
}: {
  matches: Match[];
  gameSlug: string;
  offset: number;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { lang } = useLanguage();
  const { resolvedTz } = useTimezone();
  const t = useT();

  if (!mounted) {
    return (
      <div aria-hidden className="flex flex-col gap-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-xl bg-surface" />
        ))}
      </div>
    );
  }

  const now = new Date();
  const zonedParts = new Intl.DateTimeFormat("en-US", {
    timeZone: resolvedTz,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(now);
  const zy = Number(zonedParts.find((p) => p.type === "year")?.value);
  const zm = Number(zonedParts.find((p) => p.type === "month")?.value) - 1;
  const monthStart = Date.UTC(zy, zm + offset, 1);
  const monthEnd = Date.UTC(zy, zm + offset + 1, 1);
  const monthLabel = new Intl.DateTimeFormat(localeTag(lang), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(monthStart);

  return (
    <div className="flex flex-col gap-3">
      <PeriodNav
        prevHref={`/${gameSlug}?view=month&o=${offset - 1}`}
        nextHref={`/${gameSlug}?view=month&o=${offset + 1}`}
        label={monthLabel}
        badge={offset === 0 ? t("thisMonth") : null}
      />
      <MonthSummaryList
        matches={matches}
        gameSlug={gameSlug}
        rangeStart={monthStart}
        rangeEnd={monthEnd}
      />
    </div>
  );
}
