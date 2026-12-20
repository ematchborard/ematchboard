"use client";

import Link from "next/link";
import { useState } from "react";
import { DAY_MS, localDayStart, parseDateStr, toDateStr } from "@/lib/date";
import { useLanguage } from "@/lib/follow";
import { localeTag, useT } from "@/lib/i18n";
import { useTimezone } from "@/lib/timezone";

// Dayビューの日付ナビ: ‹ [ラベル+カレンダー] › 。
// 日付はURL(?view=day&d=YYYY-MM-DD)で持つので、リンク遷移=サーバー再取得。
// カレンダーはFotMob風のポップアップ(月送り、今日マーク、選択日ハイライト)。
// 日付の区切り・表示はユーザーが選んだ言語/タイムゾーン基準(zoned値、UTC getterで読む)。

function Calendar({
  basePath,
  selectedStart,
  resolvedTz,
  locale,
  onPick,
}: {
  basePath: string;
  selectedStart: number;
  resolvedTz: string;
  locale: string;
  onPick: () => void;
}) {
  const sel = new Date(selectedStart);
  const [viewYear, setViewYear] = useState(sel.getUTCFullYear());
  const [viewMonth, setViewMonth] = useState(sel.getUTCMonth());

  const todayStart = localDayStart(new Date(), resolvedTz);
  const monthFirst = Date.UTC(viewYear, viewMonth, 1);
  const gridStart = monthFirst - new Date(monthFirst).getUTCDay() * DAY_MS; // 日曜はじまり
  const cells = Array.from({ length: 42 }, (_, i) => gridStart + i * DAY_MS);
  const monthLabel = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(monthFirst);
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" }).format(
      Date.UTC(2026, 1, 1 + i) // 2026-02-01は日曜
    )
  );

  const shiftMonth = (delta: number) => {
    const m = viewMonth + delta;
    setViewYear(viewYear + Math.floor(m / 12));
    setViewMonth(((m % 12) + 12) % 12);
  };

  return (
    <div className="absolute left-1/2 top-full z-20 mt-2 w-72 -translate-x-1/2 rounded-xl border border-border-subtle bg-surface p-3 shadow-xl shadow-black/40">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          aria-label="Previous month"
          className="rounded-lg px-3 py-1 font-semibold text-muted hover:bg-surface-hover hover:text-foreground"
        >
          ‹
        </button>
        <p className="text-sm font-semibold">{monthLabel}</p>
        <button
          type="button"
          onClick={() => shiftMonth(1)}
          aria-label="Next month"
          className="rounded-lg px-3 py-1 font-semibold text-muted hover:bg-surface-hover hover:text-foreground"
        >
          ›
        </button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center">
        {weekdays.map((w, i) => (
          <span key={i} className="pb-1 text-[10px] font-semibold text-muted">
            {w}
          </span>
        ))}
        {cells.map((start) => {
          const d = new Date(start);
          const inMonth = d.getUTCMonth() === viewMonth;
          const isSelected = start === selectedStart;
          const isToday = start === todayStart;
          return (
            <Link
              key={start}
              href={`${basePath}?view=day&d=${toDateStr(start, "UTC")}`}
              onClick={onPick}
              className={`rounded-lg py-1.5 text-xs tabular-nums transition-colors ${
                isSelected
                  ? "bg-brand/20 font-bold text-brand"
                  : inMonth
                    ? "text-foreground hover:bg-surface-hover"
                    : "text-muted/40 hover:bg-surface-hover"
              } ${isToday && !isSelected ? "font-bold text-brand" : ""}`}
            >
              {d.getUTCDate()}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function DateNav({
  basePath,
  selectedDate,
}: {
  basePath: string;
  selectedDate: string;
}) {
  const [calOpen, setCalOpen] = useState(false);
  const { lang } = useLanguage();
  const { resolvedTz } = useTimezone();
  const t = useT();
  const locale = localeTag(lang);
  const selectedStart = parseDateStr(selectedDate) ?? localDayStart(new Date(), resolvedTz);
  const todayStart = localDayStart(new Date(), resolvedTz);

  const relLabel =
    selectedStart === todayStart
      ? t("today")
      : selectedStart === todayStart + DAY_MS
        ? t("tomorrow")
        : selectedStart === todayStart - DAY_MS
          ? t("yesterday")
          : null;
  const dateLabel = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(selectedStart);

  return (
    <div className="relative">
      <div className="flex items-center justify-between rounded-xl border border-border-subtle bg-surface p-1">
        <Link
          href={`${basePath}?view=day&d=${toDateStr(selectedStart - DAY_MS, "UTC")}`}
          aria-label="Previous day"
          className="rounded-lg px-4 py-1.5 font-semibold text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
        >
          ‹
        </Link>
        <button
          type="button"
          onClick={() => setCalOpen(!calOpen)}
          aria-label="Pick a date from the calendar"
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-surface-hover"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 text-muted"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          {relLabel ?? dateLabel}
          {relLabel && (
            <span className="text-[11px] font-normal text-muted">{dateLabel}</span>
          )}
          <span className={`text-[9px] text-muted ${calOpen ? "rotate-180" : ""}`}>
            ▼
          </span>
        </button>
        <Link
          href={`${basePath}?view=day&d=${toDateStr(selectedStart + DAY_MS, "UTC")}`}
          aria-label="Next day"
          className="rounded-lg px-4 py-1.5 font-semibold text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
        >
          ›
        </Link>
      </div>
      {calOpen && (
        <Calendar
          basePath={basePath}
          selectedStart={selectedStart}
          resolvedTz={resolvedTz}
          locale={locale}
          onPick={() => setCalOpen(false)}
        />
      )}
    </div>
  );
}
