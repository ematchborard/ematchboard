"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n";
import { offsetLabel, useTimezone } from "@/lib/timezone";

// フッターの文言(Source/All times/About・Contact・Privacy Policy)。
// タイムゾーン表示があるためクライアント側で描画する。

export default function SiteFooter() {
  const t = useT();
  const { ready, tz, resolvedTz } = useTimezone();
  const zoneLabel = ready
    ? tz === "auto"
      ? t("autoTz", { zone: offsetLabel(resolvedTz) })
      : `${t(`tz_${tz.replace(/\//g, "_")}` as never)} ${offsetLabel(resolvedTz)}`
    : "";

  return (
    <footer className="mx-auto w-full max-w-5xl px-4 pb-6 text-center text-xs text-muted">
      <p>
        {t("sourceLine")}
        {ready && ` · ${t("allTimesIn", { zone: zoneLabel })}`}
      </p>
      <p className="mt-1.5 flex justify-center gap-3">
        <Link href="/about" className="hover:text-foreground">
          {t("about")}
        </Link>
        <Link href="/contact" className="hover:text-foreground">
          {t("contact")}
        </Link>
        <Link href="/privacy" className="hover:text-foreground">
          {t("privacyPolicy")}
        </Link>
      </p>
    </footer>
  );
}
