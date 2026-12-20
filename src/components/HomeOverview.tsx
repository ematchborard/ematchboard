"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { DAY_MS, localDayStart, parseDateStr, toDateStr } from "@/lib/date";
import { useFollowedGames, useLanguage } from "@/lib/follow";
import { localeTag, useT } from "@/lib/i18n";
import type { GameConfig } from "@/lib/games";
import { eventsOverlapping } from "@/lib/manual-events";
import type { ViewMode } from "@/lib/range";
import { useTimezone } from "@/lib/timezone";
import type { Match } from "@/lib/types";
import DateNav from "./DateNav";
import EventList from "./EventList";
import MonthSummaryList from "./MonthSummaryList";
import PeriodNav from "./PeriodNav";
import TournamentGroups from "./TournamentGroups";

// 総合ホーム。フォロー中ゲームごとにダイジェストを縦に並べる。
// Day(カレンダー付き)/Week/Month をゲームページと同じ操作感で切り替えられる。
// その他のゲームはボタンで表示/非表示、⭐でフォロー管理。

function GameSection({
  game,
  followed,
  onToggle,
  children,
}: {
  game: GameConfig;
  followed: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const t = useT();
  return (
    <section>
      <div className="mb-2 flex items-center gap-2">
        {game.logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- 自前ホストのロゴ画像(public/game-logos)
          <img
            src={game.logo}
            alt=""
            className={`h-7 w-7 shrink-0 object-contain ${game.logoFixedColor ? "" : "game-logo-auto"}`}
          />
        ) : (
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[9px] font-bold"
            style={{ backgroundColor: `${game.accent}22`, color: game.accent }}
          >
            {game.short}
          </span>
        )}
        <Link
          href={`/${game.slug}`}
          className="truncate text-sm font-bold hover:underline"
        >
          {game.name}
        </Link>
        <button
          type="button"
          onClick={onToggle}
          aria-label={followed ? `Unfollow ${game.name}` : `Follow ${game.name}`}
          title={followed ? t("unfollowTitle") : t("followTitle")}
          className={`shrink-0 text-sm transition-colors ${
            followed
              ? "text-amber-400 hover:text-muted"
              : "text-muted/40 hover:text-amber-400"
          }`}
        >
          {followed ? "★" : "☆"}
        </button>
        <Link
          href={`/${game.slug}`}
          className="ml-auto shrink-0 text-xs text-muted hover:text-foreground"
        >
          {t("allMatches")} ›
        </Link>
      </div>
      {children}
    </section>
  );
}

function EmptyNote({ text }: { text: string }) {
  return (
    <p className="rounded-xl border border-border-subtle bg-surface px-4 py-4 text-center text-xs text-muted">
      {text}
    </p>
  );
}

export default function HomeOverview({
  perGame,
  view,
  offset,
  selectedDate,
}: {
  perGame: { slug: string; matches: Match[] }[];
  view: ViewMode;
  offset: number;
  selectedDate: string | null;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const {
    ready,
    followed,
    others,
    isFollowed,
    toggleFollow,
    showOthers,
    setShowOthers,
  } = useFollowedGames();
  const { lang } = useLanguage();
  const { resolvedTz } = useTimezone();
  const t = useT();

  if (!mounted || !ready) {
    return (
      <div aria-hidden className="flex flex-col gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl bg-surface" />
        ))}
      </div>
    );
  }

  const bySlug = new Map(perGame.map((p) => [p.slug, p.matches]));
  const todayStart = localDayStart(new Date(), resolvedTz);

  // ビューごとの期間ナビと、各ゲームのセクション本体の作り方を決める
  let nav: ReactNode;
  let renderBody: (game: GameConfig, matches: Match[]) => ReactNode;

  if (view === "week") {
    const dow = (new Date(todayStart).getUTCDay() + 6) % 7; // 月曜=0
    const weekStart = todayStart - dow * DAY_MS + offset * 7 * DAY_MS;
    const weekEnd = weekStart + 7 * DAY_MS;
    const fmt = new Intl.DateTimeFormat(localeTag(lang), {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
    nav = (
      <PeriodNav
        prevHref={`/?view=week&o=${offset - 1}`}
        nextHref={`/?view=week&o=${offset + 1}`}
        label={`${fmt.format(weekStart)} – ${fmt.format(weekEnd - DAY_MS)}`}
        badge={offset === 0 ? t("thisWeek") : null}
      />
    );
    renderBody = (game, matches) => {
      if (game.eventsOnly) {
        return (
          <EventList events={eventsOverlapping(game.slug, weekStart, weekEnd)} />
        );
      }
      const inWeek = matches.filter((m) => {
        if (!m.begin_at) return false;
        const start = localDayStart(new Date(m.begin_at), resolvedTz);
        return start >= weekStart && start < weekEnd;
      });
      return inWeek.length === 0 ? (
        <EmptyNote text={t("noMatchesThisWeek")} />
      ) : (
        <TournamentGroups
          matches={inWeek}
          gameSlug={game.slug}
          maxGroups={3}
          maxMatchesPerGroup={4}
        />
      );
    };
  } else if (view === "month") {
    const now = new Date();
    const zonedParts = new Intl.DateTimeFormat("en-US", {
      timeZone: resolvedTz,
      year: "numeric",
      month: "2-digit",
    }).formatToParts(now);
    const zy = Number(zonedParts.find((p) => p.type === "year")?.value);
    const zm = Number(zonedParts.find((p) => p.type === "month")?.value) - 1;
    const monthStart = Date.UTC(zy, zm + offset, 1);
    const monthEnd = Date.UTC(zy, zm + offset + 1, 1);
    const label = new Intl.DateTimeFormat(localeTag(lang), {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(monthStart);
    nav = (
      <PeriodNav
        prevHref={`/?view=month&o=${offset - 1}`}
        nextHref={`/?view=month&o=${offset + 1}`}
        label={label}
        badge={offset === 0 ? t("thisMonth") : null}
      />
    );
    renderBody = (game, matches) => {
      if (game.eventsOnly) {
        return (
          <EventList events={eventsOverlapping(game.slug, monthStart, monthEnd)} />
        );
      }
      return (
        <MonthSummaryList
          matches={matches}
          gameSlug={game.slug}
          rangeStart={monthStart}
          rangeEnd={monthEnd}
        />
      );
    };
  } else {
    const effectiveDate = selectedDate ?? toDateStr(todayStart, "UTC");
    const selStart = parseDateStr(effectiveDate) ?? todayStart;
    nav = <DateNav basePath="/" selectedDate={effectiveDate} />;
    renderBody = (game, matches) => {
      if (game.eventsOnly) {
        return (
          <EventList
            events={eventsOverlapping(game.slug, selStart, selStart + DAY_MS)}
          />
        );
      }
      const onDay = matches.filter(
        (m) =>
          m.begin_at && localDayStart(new Date(m.begin_at), resolvedTz) === selStart
      );
      return onDay.length === 0 ? (
        <EmptyNote text={t("noMatchesThisDay")} />
      ) : (
        <TournamentGroups
          matches={onDay}
          gameSlug={game.slug}
          maxGroups={2}
          maxMatchesPerGroup={4}
        />
      );
    };
  }

  return (
    <div className="flex flex-col gap-6">
      {nav}

      {followed.length === 0 && (
        <p className="rounded-xl border border-border-subtle bg-surface px-4 py-6 text-center text-sm text-muted">
          {t("followEmptyHome")}
        </p>
      )}

      {followed.map((game) => (
        <GameSection
          key={game.slug}
          game={game}
          followed={isFollowed(game.slug)}
          onToggle={() => toggleFollow(game.slug)}
        >
          {renderBody(game, bySlug.get(game.slug) ?? [])}
        </GameSection>
      ))}

      {others.length > 0 && (
        <button
          type="button"
          onClick={() => setShowOthers(!showOthers)}
          className="rounded-xl border border-border-subtle bg-surface px-4 py-2.5 text-sm font-semibold text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
        >
          {showOthers ? t("hideOtherGames") : t("showOtherGames", { n: others.length })}
        </button>
      )}

      {showOthers &&
        others.map((game) => (
          <GameSection
            key={game.slug}
            game={game}
            followed={isFollowed(game.slug)}
            onToggle={() => toggleFollow(game.slug)}
          >
            {renderBody(game, bySlug.get(game.slug) ?? [])}
          </GameSection>
        ))}
    </div>
  );
}
