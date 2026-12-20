"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/follow";
import { localeTag } from "@/lib/i18n";
import { useTimezone } from "@/lib/timezone";

// 日時をユーザーが選んだ言語・タイムゾーンで表示する小部品
// (マウント後に描画してサーバー/端末とのズレを防ぐ)

export default function LocalTime({
  iso,
  mode = "datetime",
}: {
  iso: string;
  mode?: "datetime" | "time";
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { lang } = useLanguage();
  const { resolvedTz } = useTimezone();
  if (!mounted) return <span aria-hidden>…</span>;

  const options: Intl.DateTimeFormatOptions =
    mode === "time"
      ? { hour: "2-digit", minute: "2-digit", timeZone: resolvedTz }
      : {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          timeZone: resolvedTz,
        };
  return <>{new Intl.DateTimeFormat(localeTag(lang), options).format(new Date(iso))}</>;
}
