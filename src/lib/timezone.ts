"use client";

import { useCallback, useEffect, useState } from "react";

// ヘッダーのタイムゾーン選択(言語とは別の設定)。試合時刻・日付の区切りに使う。
// 2026-12-20、emb_brand3の指示で追加。

const TZ_KEY = "esports-mob:tz";
const CHANGE_EVENT = "esports-mob:tz-changed";

export const TIMEZONES = [
  { code: "auto", zone: null },
  { code: "Asia/Tokyo", zone: "Asia/Tokyo" },
  { code: "Asia/Seoul", zone: "Asia/Seoul" },
  { code: "Asia/Shanghai", zone: "Asia/Shanghai" },
  { code: "UTC", zone: "UTC" },
  { code: "Europe/London", zone: "Europe/London" },
  { code: "Europe/Berlin", zone: "Europe/Berlin" },
  { code: "America/New_York", zone: "America/New_York" },
  { code: "America/Los_Angeles", zone: "America/Los_Angeles" },
  { code: "America/Sao_Paulo", zone: "America/Sao_Paulo" },
] as const;

export type TimezoneCode = (typeof TIMEZONES)[number]["code"];

function isTimezoneCode(v: string): v is TimezoneCode {
  return TIMEZONES.some((t) => t.code === v);
}

function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

// "auto" はその端末のタイムゾーンに解決する。それ以外はIANA名そのもの
export function resolveTimeZone(code: string): string {
  if (code === "auto") return browserTimeZone();
  return code;
}

// "UTC+9" / "UTC-5" のような短いオフセット表記(夏時間も加味して毎回計算)
export function offsetLabel(timeZone: string, at: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "shortOffset",
    }).formatToParts(at);
    const raw = parts.find((p) => p.type === "timeZoneName")?.value ?? "UTC+0";
    return raw.replace("GMT", "UTC").replace(/^UTC$/, "UTC+0");
  } catch {
    return "UTC+0";
  }
}

function readTz(): TimezoneCode {
  try {
    const v = localStorage.getItem(TZ_KEY);
    return v && isTimezoneCode(v) ? v : "auto";
  } catch {
    return "auto";
  }
}

export function useTimezone(): {
  ready: boolean;
  tz: TimezoneCode;
  resolvedTz: string;
  setTz: (code: TimezoneCode) => void;
} {
  const [ready, setReady] = useState(false);
  const [tz, setTzState] = useState<TimezoneCode>("auto");

  useEffect(() => {
    const sync = () => setTzState(readTz());
    sync();
    setReady(true);
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const setTz = useCallback((code: TimezoneCode) => {
    localStorage.setItem(TZ_KEY, code);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return { ready, tz, resolvedTz: resolveTimeZone(ready ? tz : "auto"), setTz };
}
