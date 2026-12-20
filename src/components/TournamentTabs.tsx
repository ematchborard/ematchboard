"use client";

import Link from "next/link";
import type { DictKey } from "@/lib/i18n";
import { useT } from "@/lib/i18n";

// 大会ページ内のコンテンツ種別タブ(トーナメント表/日程・結果/出場チーム)。
// ViewTabsと同じくURLクエリ駆動(?tab=)のサーバーサイド切り替えで、SEO的にも
// タブごとに実際にレンダリングされたHTMLが変わる

export type TournamentTab = "bracket" | "schedule" | "teams";

const TABS: { key: TournamentTab; labelKey: DictKey }[] = [
  { key: "bracket", labelKey: "bracket" },
  { key: "schedule", labelKey: "scheduleResults" },
  { key: "teams", labelKey: "teams" },
];

export default function TournamentTabs({
  basePath,
  active,
}: {
  basePath: string;
  active: TournamentTab;
}) {
  const t = useT();
  return (
    <div className="grid grid-cols-3 gap-1 rounded-xl border border-border-subtle bg-surface p-1">
      {TABS.map((tab) => (
        <Link
          key={tab.key}
          href={tab.key === "bracket" ? basePath : `${basePath}?tab=${tab.key}`}
          className={`rounded-lg px-2 py-1.5 text-center text-sm font-semibold transition-colors ${
            active === tab.key
              ? "bg-surface-hover text-foreground"
              : "text-muted hover:text-foreground"
          }`}
        >
          {t(tab.labelKey)}
        </Link>
      ))}
    </div>
  );
}
