"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isEwcActive } from "@/lib/ewc";
import { useFollowedGames } from "@/lib/follow";
import { useT } from "@/lib/i18n";
import type { RunningSerie } from "@/lib/featured";

// スマホ幅用の上部タブ。Home + 開催中の大会(赤ドット付き) + フォロー中の
// ゲームを出す。フォローの追加・解除は Home 画面(またはデスクトップの
// サイドバー)の⭐で行う。

export default function GameTabs({
  runningSeries = [],
}: {
  runningSeries?: RunningSerie[];
}) {
  const pathname = usePathname();
  const { ready, followed } = useFollowedGames();
  const t = useT();

  return (
    <nav className="mt-3 flex gap-5 overflow-x-auto">
      <Link
        href="/"
        prefetch={false}
        className={`whitespace-nowrap border-b-[3px] pb-2 text-sm font-semibold transition-colors ${
          pathname === "/"
            ? "border-accent text-accent-text"
            : "border-transparent text-muted hover:text-foreground"
        }`}
      >
        {t("home")}
      </Link>
      {runningSeries.slice(0, 3).map((s) => (
        <Link
          key={s.key}
          href={s.url}
          prefetch={false}
          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-[3px] pb-2 text-sm font-semibold transition-colors ${
            pathname === s.url
              ? "border-accent text-accent-text"
              : "border-transparent text-muted hover:text-foreground"
          }`}
        >
          <span className="shrink-0 rounded bg-live px-1 py-0.5 text-[10px] font-black text-on-live">
            LIVE
          </span>
          {s.leagueName}
        </Link>
      ))}
      {isEwcActive() && (
        <Link
          href="/ewc"
          prefetch={false}
          className={`whitespace-nowrap border-b-2 pb-2 text-sm font-semibold transition-colors ${
            pathname === "/ewc" || pathname.startsWith("/ewc/")
              ? "border-amber-400 text-amber-400"
              : "border-transparent text-muted hover:text-foreground"
          }`}
        >
          🏆 EWC
        </Link>
      )}
      {ready &&
        followed.map((game) => {
          const active =
            pathname === `/${game.slug}` ||
            pathname.startsWith(`/${game.slug}/`);
          return (
            <Link
              key={game.slug}
              href={`/${game.slug}`}
              prefetch={false}
              className={`whitespace-nowrap border-b-[3px] pb-2 text-sm font-semibold transition-colors ${
                active
                  ? "border-accent text-accent-text"
                  : "border-transparent text-muted hover:text-foreground"
              }`}
            >
              {game.name}
            </Link>
          );
        })}
    </nav>
  );
}
