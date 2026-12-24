"use client";

import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";

// ダーク/ライトの切り替えボタン(案A「文字のスイッチ」)。選択は localStorage に
// 保存し、初期表示のチラつきは layout.tsx のインラインスクリプトが防ぐ。
// 絵文字は使わず、DARK/LIGHTの文字(英語固定)+色付きの丸で表現する。

const KEY = "esports-mob:theme";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const t = useT();

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === "light") setTheme("light");
    } catch {}
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {}
    if (next === "light") {
      document.documentElement.dataset.theme = "light";
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={theme === "dark"}
      aria-label={t("themeToggleAria")}
      className="flex h-11 items-center"
    >
      <span
        className="flex h-9 items-center gap-2 rounded-full border border-border-subtle bg-surface pl-[14px] pr-1.5 text-xs font-bold text-foreground"
        style={{ letterSpacing: "1px" }}
      >
        {theme === "dark" ? "DARK" : "LIGHT"}
        <span
          aria-hidden
          className={`h-6 w-6 rounded-full transition-colors duration-200 motion-reduce:transition-none ${
            theme === "dark" ? "bg-live" : "bg-accent"
          }`}
        />
      </span>
    </button>
  );
}
