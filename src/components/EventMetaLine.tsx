"use client";

import { useLanguage } from "@/lib/follow";
import { localeTag, useT } from "@/lib/i18n";

// 大会/イベントページ見出し下の「ゲーム名 · 期間 · N試合」行。
// 期間の書式(月名)と試合数の単数/複数は選択中の言語に合わせる。
// 期間はタイムゾーンまでは揃えず(複数日イベントの大まかな表示のため)UTC扱いのまま。

export default function EventMetaLine({
  gameName,
  from,
  to,
  matchCount,
  tier,
}: {
  gameName: string;
  from: string | null;
  to: string | null;
  matchCount?: number;
  tier?: string | null;
}) {
  const { lang } = useLanguage();
  const t = useT();

  const dateFormat = new Intl.DateTimeFormat(localeTag(lang), {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  const period = from && to ? `${dateFormat.format(new Date(from))} – ${dateFormat.format(new Date(to))}` : null;
  const matchLabel =
    matchCount == null
      ? null
      : matchCount === 1
        ? t("matchCountOne", { n: matchCount })
        : t("matchCountOther", { n: matchCount });

  return (
    <p className="text-xs text-muted">
      {gameName}
      {period && ` · ${period}`}
      {matchLabel && ` · ${matchLabel}`}
      {tier && ` · Tier ${tier.toUpperCase()}`}
    </p>
  );
}
