"use client";

import { useT } from "@/lib/i18n";
import { offsetLabel, resolveTimeZone, TIMEZONES, useTimezone } from "@/lib/timezone";

// ヘッダーの言語セレクトの隣に置く、タイムゾーン選択(言語とは別設定)。
// 2026-12-20、emb_brand3の「言語切替バグ修正」指示で追加。
// オフセット表示(UTC+9など)は端末の時刻に依存するため、マウント前はコード名だけ
// 出してハイドレーションのズレを防ぐ(他の時刻表示と同じ作法)。

function labelFor(code: (typeof TIMEZONES)[number]["code"], t: ReturnType<typeof useT>): string {
  if (code === "auto") {
    return t("autoTz", { zone: offsetLabel(resolveTimeZone("auto")) });
  }
  const key = `tz_${code.replace(/\//g, "_")}`;
  return `${t(key as never)} ${offsetLabel(code)}`;
}

export default function TimezoneSelect() {
  const { ready, tz, setTz } = useTimezone();
  const t = useT();

  return (
    <select
      aria-label="Timezone"
      title={ready ? t("allTimesIn", { zone: labelFor(tz, t) }) : undefined}
      value={ready ? tz : "auto"}
      onChange={(e) => setTz(e.target.value as (typeof TIMEZONES)[number]["code"])}
      className="h-11 min-w-11 rounded-xl border border-border-subtle bg-surface px-2.5 text-xs font-medium text-muted outline-none transition-colors hover:text-foreground"
    >
      {TIMEZONES.map((z) => (
        <option key={z.code} value={z.code}>
          {ready ? labelFor(z.code, t) : z.code}
        </option>
      ))}
    </select>
  );
}
