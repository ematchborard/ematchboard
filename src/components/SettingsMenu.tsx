"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import LanguageSelect from "./LanguageSelect";
import ThemeToggle from "./ThemeToggle";
import TimezoneSelect from "./TimezoneSelect";

// スマホ幅用。言語・タイムゾーン・テーマ切替を⚙ボタンの中にまとめる
// (ヘッダーが狭く、3つを並べる余白がないため)。

export default function SettingsMenu() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const t = useT();

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={t("settingsAria")}
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-border-subtle bg-surface text-base transition-colors hover:bg-surface-hover"
      >
        ⚙
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 flex w-48 flex-col gap-2 rounded-xl border border-border-subtle bg-surface p-2 shadow-xl shadow-black/40">
          <LanguageSelect />
          <TimezoneSelect />
          <ThemeToggle />
        </div>
      )}
    </div>
  );
}
