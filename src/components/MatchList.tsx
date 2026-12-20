"use client";

import { useEffect, useState } from "react";
import { localDayStart, parseDateStr, toDateStr } from "@/lib/date";
import { useT } from "@/lib/i18n";
import { useTimezone } from "@/lib/timezone";
import type { Match } from "@/lib/types";
import DateNav from "./DateNav";
import TournamentGroups from "./TournamentGroups";

// Dayビュー: ‹ › とカレンダーで任意の日付に移動できる(URLの?d=YYYY-MM-DDで指定)。
// 日付のグルーピングと時刻表示は「ユーザーの」タイムゾーンで行いたいので
// クライアント側で実施する。マウント前はスケルトンを出す。

export default function MatchList({
  matches,
  gameSlug,
  basePath,
  selectedDate,
  upcoming = [],
  recent = [],
}: {
  matches: Match[];
  gameSlug: string;
  basePath: string;
  selectedDate: string | null;
  // 当日0件の時のフォールバック(次の試合/直近の結果)。Googlebotが試合の無い日に
  // 巡回してもページが実質空にならないようにするため(2026-12-16、ソフト404対応)
  upcoming?: Match[];
  recent?: Match[];
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { resolvedTz } = useTimezone();
  const t = useT();

  if (!mounted) {
    return (
      <div aria-hidden className="flex flex-col gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl bg-surface" />
        ))}
      </div>
    );
  }

  const effectiveDate = selectedDate ?? toDateStr(localDayStart(new Date(), resolvedTz), "UTC");
  const selectedStart =
    parseDateStr(effectiveDate) ?? localDayStart(new Date(), resolvedTz);

  const dayMatches = matches.filter(
    (m) => m.begin_at && localDayStart(new Date(m.begin_at), resolvedTz) === selectedStart
  );

  if (dayMatches.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <DateNav basePath={basePath} selectedDate={effectiveDate} />
        <p className="rounded-lg bg-surface px-3 py-2 text-xs text-muted">
          {t("noMatchesThisDay")}
        </p>
        {upcoming.length > 0 && (
          <section>
            <h2 className="mb-2 text-sm font-semibold">{t("nextMatches")}</h2>
            <TournamentGroups matches={upcoming} gameSlug={gameSlug} />
          </section>
        )}
        {recent.length > 0 && (
          <section>
            <h2 className="mb-2 text-sm font-semibold">{t("recentResults")}</h2>
            <TournamentGroups matches={recent} gameSlug={gameSlug} />
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <DateNav basePath={basePath} selectedDate={effectiveDate} />
      <TournamentGroups
        matches={dayMatches}
        gameSlug={gameSlug}
        emptyText={t("noMatchesThisDay")}
      />
    </div>
  );
}
