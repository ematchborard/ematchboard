"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/follow";
import { localeTag, useT } from "@/lib/i18n";
import type { ManualEvent } from "@/lib/manual-events";

// Events onlyタイトル(Apex/Fortnite/TFT)の大会カード一覧。
// 開催中/終了のステータスは閲覧時点に依存するのでマウント後に付ける。
// 日付は(ユーザーのタイムゾーンではなく)イベントの素のカレンダー日付を
// そのままUTC扱いで出す(複数日イベントの大まかな期間表示のため)。
// 言語だけ選択中のものに合わせる。

function formatRange(e: ManualEvent, locale: string): string {
  if (e.dateNote) return e.dateNote;
  const fmt = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  const start = new Date(e.startDate);
  const end = new Date(e.endDate);
  const year = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    timeZone: "UTC",
  }).format(end);
  return e.startDate === e.endDate
    ? `${fmt.format(start)}, ${year}`
    : `${fmt.format(start)} – ${fmt.format(end)}, ${year}`;
}

function statusOf(e: ManualEvent, now: number): "live" | "upcoming" | "finished" {
  const start = Date.parse(e.startDate);
  const end = Date.parse(e.endDate) + 86_400_000;
  if (now >= start && now < end) return "live";
  return now < start ? "upcoming" : "finished";
}

export default function EventList({ events }: { events: ManualEvent[] }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);
  const { lang } = useLanguage();
  const t = useT();
  const locale = localeTag(lang);

  if (events.length === 0) {
    return (
      <p className="rounded-xl border border-border-subtle bg-surface px-4 py-6 text-center text-sm text-muted">
        {t("noEventsInPeriod")}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {events.map((e) => {
        const status = now === null ? null : statusOf(e, now);
        return (
          <div
            key={e.id}
            className="rounded-xl border border-border-subtle bg-surface px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-sm font-semibold ${
                    status === "finished" ? "opacity-60" : ""
                  }`}
                >
                  {e.name}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {formatRange(e, locale)}
                  {e.location && ` · ${e.location}`}
                  {e.prizePool && ` · ${e.prizePool}`}
                </p>
              </div>
              {status === "live" && (
                <span className="inline-flex shrink-0 items-center rounded px-1.5 py-0.5 text-[10px] font-black text-on-live bg-live">
                  LIVE
                </span>
              )}
              {status === "finished" && (
                <span className="shrink-0 text-xs text-muted">{t("finished")}</span>
              )}
              {status === "live" && e.streamUrl && (
                <a
                  href={e.streamUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-lg bg-live px-3 py-1.5 text-xs font-bold text-on-live transition-opacity hover:opacity-90"
                >
                  {t("watch")}
                </a>
              )}
              {e.detailsUrl && (
                <a
                  href={e.detailsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
                >
                  {t("details")}
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
