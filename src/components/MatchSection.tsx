"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/follow";
import { localeTag, useT } from "@/lib/i18n";
import { useTimezone } from "@/lib/timezone";
import type { Match } from "@/lib/types";
import MatchRow from "./MatchCard";

// 見出し付きのフラットな試合リスト(チームページの Upcoming / Results 用)。
// 時刻表示をユーザーのタイムゾーンにするため、マウント後に描画する。
// title/emptyTextは翻訳辞書のキー名(呼び出し元がサーバーコンポーネントの
// ことがあり、そちらではuseT()を呼べないため、キー名だけ渡してここで翻訳する)

export default function MatchSection({
  titleKey,
  matches,
  gameSlug,
  emptyTextKey,
}: {
  titleKey: "upcoming" | "recentResults";
  matches: Match[];
  gameSlug: string;
  emptyTextKey: "noUpcomingMatches" | "noRecentMatches";
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { lang } = useLanguage();
  const { resolvedTz } = useTimezone();
  const t = useT();

  const dateFormat = new Intl.DateTimeFormat(localeTag(lang), {
    month: "short",
    day: "numeric",
    timeZone: resolvedTz,
  });

  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold">{t(titleKey)}</h2>
      {!mounted ? (
        <div aria-hidden className="h-24 animate-pulse rounded-xl bg-surface" />
      ) : matches.length === 0 ? (
        <p className="rounded-xl border border-border-subtle bg-surface px-4 py-6 text-center text-sm text-muted">
          {t(emptyTextKey)}
        </p>
      ) : (
        <div className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border-subtle bg-surface">
          {matches.map((m) => (
            <MatchRow
              key={m.id}
              match={m}
              gameSlug={gameSlug}
              roundLabel={
                m.begin_at ? dateFormat.format(new Date(m.begin_at)) : null
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
