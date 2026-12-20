"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n";
import type { ViewMode } from "@/lib/range";

// Day / Week / Month のビュー切り替え。リンク遷移なのでサーバー側で
// そのビューに必要な期間のデータを取り直す。ホーム(/)とゲームページ両対応。

const VIEWS: { key: ViewMode; labelKey: "day" | "week" | "month" }[] = [
  { key: "day", labelKey: "day" },
  { key: "week", labelKey: "week" },
  { key: "month", labelKey: "month" },
];

export default function ViewTabs({
  basePath,
  view,
}: {
  basePath: string;
  view: ViewMode;
}) {
  const t = useT();
  return (
    <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl border border-border-subtle bg-surface p-1">
      {VIEWS.map((v) => (
        <Link
          key={v.key}
          href={v.key === "day" ? basePath : `${basePath}?view=${v.key}`}
          className={`rounded-lg px-2 py-1.5 text-center text-sm font-semibold transition-colors ${
            view === v.key
              ? "bg-surface-hover text-foreground"
              : "text-muted hover:text-foreground"
          }`}
        >
          {t(v.labelKey)}
        </Link>
      ))}
    </div>
  );
}
