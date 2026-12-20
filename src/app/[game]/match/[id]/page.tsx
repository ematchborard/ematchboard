import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGame } from "@/lib/games";
import {
  getMatch,
  getTeam,
  getTeamRecentMatches,
} from "@/lib/pandascore";
import { getStartggMatch } from "@/lib/startgg";
import { getAiRatingForMatch, resolveAiRatings } from "@/lib/ai-ratings";
import { selectBench, selectStartingFive } from "@/lib/lol-roles";
import type { Match, MatchDetail, Team, TeamDetail } from "@/lib/types";
import { jsonLdString } from "@/lib/seo";
import { markUnavailable } from "@/lib/unavailable-flag";
import { WORLDS_SERIE_ID } from "@/lib/worlds";
import { WORLDS_ROSTER_OVERRIDES } from "@/data/roster-overrides";
import FanMvpCard from "@/components/FanMvpCard";
import LocalTime from "@/components/LocalTime";
import MatchLineups from "@/components/MatchLineups";
import MatchRow from "@/components/MatchCard";
import PlayerRatingWidget from "@/components/PlayerRatingWidget";
import Tr from "@/components/Tr";
import UpstreamUnavailable from "@/components/UpstreamUnavailable";

// 試合詳細ページ。
// 試合前: 両チームのロスター・直近フォーム・過去の対戦成績(H2H)
// 試合中/後: マップごとの勝敗とスコア
// ※選手単位の詳細スタッツと勝率オッズはPandaScoreの有料プラン限定のため未対応

interface Props {
  params: Promise<{ game: string; id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game, id } = await params;
  const config = getGame(game);
  const match =
    config?.liveSource === "startgg"
      ? ((await getStartggMatch(Number(id)))?.match ?? null)
      : await getMatch(Number(id)).then((r) => (r.kind === "ok" ? r.data : null));
  const a = match?.opponents[0]?.opponent?.name ?? "TBD";
  const b = match?.opponents[1]?.opponent?.name ?? "TBD";
  return {
    title: match ? `${a} vs ${b} — eMATCH BOARD` : "Match — eMATCH BOARD",
    alternates: { canonical: `/${game}/match/${id}` },
  };
}

// start.gg 出典の試合はチーム(エントラント)がイベント毎の一時登録で永続IDが
// 無いため、チームページへのリンクは張らずテキスト表示のみにする
function TeamHeader({
  team,
  href,
  dim,
}: {
  team: Team | null;
  href: string | null;
  dim: boolean;
}) {
  const content = (
    <>
      <TeamLogo team={team} size="h-14 w-14" />
      <span className={`w-full truncate text-sm font-semibold ${dim ? "opacity-50" : ""}`}>
        {team?.name ?? "TBD"}
      </span>
    </>
  );
  const className = "flex min-w-0 flex-1 flex-col items-center gap-2 text-center";
  if (!href) return <div className={className}>{content}</div>;
  return (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
}

function TeamLogo({ team, size }: { team: Team | null; size: string }) {
  if (team?.image_url) {
    // eslint-disable-next-line @next/next/no-img-element -- 外部CDNのチームロゴ
    return (
      <img src={team.image_url} alt="" className={`${size} object-contain`} />
    );
  }
  return (
    <span
      className={`${size} flex items-center justify-center rounded-full bg-surface-hover text-sm font-bold text-muted`}
    >
      {team ? (team.acronym ?? team.name).slice(0, 2).toUpperCase() : "?"}
    </span>
  );
}

// 直近5戦の勝敗(この試合自体は除く)
function formOf(recent: Match[], teamId: number, excludeMatchId: number): ("勝" | "敗")[] {
  return recent
    .filter((m) => m.id !== excludeMatchId && m.status === "finished")
    .slice(0, 5)
    .map((m) => (m.winner_id === teamId ? "勝" : "敗"));
}

export default async function MatchPage({ params }: Props) {
  const { game, id: idParam } = await params;
  const config = getGame(game);
  const id = Number(idParam);
  if (!config || !Number.isFinite(id)) notFound();

  const isStartgg = config.liveSource === "startgg";
  let match: MatchDetail | null;
  let teamA: TeamDetail | null;
  let teamB: TeamDetail | null;
  // null = 取得失敗(欄ごと非表示にする)。[] = 取得できたが直近の試合が無い
  let recentA: Match[] | null = [];
  let recentB: Match[] | null = [];
  // ロスター取得(getTeam)はWorldsのファン採点機能が選手名を必要とする分だけに
  // 絞る。それ以外の試合はチームページへのリンクで代替し(下のJSX参照)、
  // PandaScore呼び出しを1試合あたり最大2回減らす
  let isWorldsMatch = false;

  if (isStartgg) {
    const result = await getStartggMatch(id);
    if (!result) notFound();
    match = result.match;
    teamA = result.teamA;
    teamB = result.teamB;
  } else {
    const matchResult = await getMatch(id);
    if (matchResult.kind === "not_found") notFound();
    if (matchResult.kind === "unavailable") {
      await markUnavailable(`/${config.slug}/match/${id}`);
      return <UpstreamUnavailable />;
    }
    match = matchResult.data;
    isWorldsMatch = match.serie?.id === WORLDS_SERIE_ID;
    const refA = match.opponents[0]?.opponent ?? null;
    const refB = match.opponents[1]?.opponent ?? null;
    // 直近成績(getTeamRecentMatches)はチームID単位でCache APIに6時間
    // キャッシュされるので、古い試合でも毎回PandaScoreを叩くわけではない
    const [teamAResult, teamBResult, recentAResult, recentBResult] = await Promise.all([
      isWorldsMatch && refA ? getTeam(refA.id) : Promise.resolve(null),
      isWorldsMatch && refB ? getTeam(refB.id) : Promise.resolve(null),
      refA ? getTeamRecentMatches(refA.id) : Promise.resolve([]),
      refB ? getTeamRecentMatches(refB.id) : Promise.resolve([]),
    ]);
    teamA = teamAResult?.kind === "ok" ? teamAResult.data : null;
    teamB = teamBResult?.kind === "ok" ? teamBResult.data : null;
    recentA = recentAResult;
    recentB = recentBResult;
  }

  const teamARef = match.opponents[0]?.opponent ?? null;
  const teamBRef = match.opponents[1]?.opponent ?? null;
  // ファン採点(MVPカード・ラインナップの点数バッジ・投票カード)で共通して使う
  // 「控えを除いた5人」。3箇所で同じ選出結果にするため一度だけ計算する。
  // 手動スタメン指定(チームのacronymで引く)はdata/roster-overrides.ts参照
  const ratingTeamAPlayers = isWorldsMatch
    ? selectStartingFive(
        teamA?.players ?? [],
        teamA?.acronym ? WORLDS_ROSTER_OVERRIDES[teamA.acronym.toUpperCase()] : undefined,
        teamA?.acronym ?? undefined
      )
    : [];
  const ratingTeamBPlayers = isWorldsMatch
    ? selectStartingFive(
        teamB?.players ?? [],
        teamB?.acronym ? WORLDS_ROSTER_OVERRIDES[teamB.acronym.toUpperCase()] : undefined,
        teamB?.acronym ?? undefined
      )
    : [];
  const ratingTeamABench = isWorldsMatch ? selectBench(teamA?.players ?? [], ratingTeamAPlayers) : [];
  const ratingTeamBBench = isWorldsMatch ? selectBench(teamB?.players ?? [], ratingTeamBPlayers) : [];
  // AI評価(参考)。data/ai-ratings.jsonに該当matchIdが無ければ常に空(非表示)
  const aiMatchRating = isWorldsMatch ? getAiRatingForMatch(match.id) : null;
  const aiRatings = resolveAiRatings(aiMatchRating, [...ratingTeamAPlayers, ...ratingTeamBPlayers]);

  const scoreOf = (team: Team | null) =>
    team ? (match.results.find((r) => r.team_id === team.id)?.score ?? null) : null;
  const scoreA = scoreOf(teamARef);
  const scoreB = scoreOf(teamBRef);
  const running = match.status === "running";
  const finished = match.status === "finished";
  // PandaScoreがまれにleague/serie/tournamentを欠いた試合データを返すことがあるため、
  // 値が無くても落ちないようフォールバックする
  const eventName = `${match.league?.name ?? ""} ${match.serie?.full_name ?? ""}`.trim();

  const h2h =
    teamARef && teamBRef
      ? (recentA ?? []).filter(
          (m) =>
            m.id !== match.id &&
            m.status === "finished" &&
            m.opponents.some((o) => o.opponent.id === teamBRef.id)
        )
      : [];
  const h2hAWins = h2h.filter((m) => m.winner_id === teamARef?.id).length;
  const h2hBWins = h2h.filter((m) => m.winner_id === teamBRef?.id).length;

  const formA = teamARef ? formOf(recentA ?? [], teamARef.id, match.id) : [];
  const formB = teamBRef ? formOf(recentB ?? [], teamBRef.id, match.id) : [];

  const nameOf = (teamId: number | null) =>
    teamId === teamARef?.id
      ? (teamARef?.name ?? "?")
      : teamId === teamBRef?.id
        ? (teamBRef?.name ?? "?")
        : "?";
  const showMaps =
    match.games.length > 0 && (finished || running) && match.results.length > 0;
  const streams = match.streams_list.filter((s) => s.raw_url);

  // 検索エンジン向けの構造化データ(試合=スポーツイベント+対戦チーム)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: `${teamARef?.name ?? "TBD"} vs ${teamBRef?.name ?? "TBD"} — ${eventName}`,
    sport: config.name,
    startDate: match.begin_at ?? undefined,
    eventStatus: "https://schema.org/EventScheduled",
    competitor: [teamARef, teamBRef]
      .filter((t): t is NonNullable<typeof t> => Boolean(t))
      .map((t) => ({ "@type": "SportsTeam", name: t.name })),
    superEvent: { "@type": "SportsEvent", name: eventName },
    url: `https://ematchboard.com/${config.slug}/match/${match.id}`,
  };

  return (
    <div className="flex flex-col gap-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />
      {match.serie ? (
        <Link
          href={`/${config.slug}/event/${match.serie.id}`}
          className="text-xs text-muted hover:text-foreground"
        >
          ‹ {eventName}
        </Link>
      ) : (
        <span className="text-xs text-muted">‹ {eventName}</span>
      )}

      <header className="rounded-xl border border-border-subtle bg-surface px-4 py-4">
        <p className="mb-3 text-center text-xs text-muted">
          {eventName} · {match.tournament?.name ?? ""} · BO{match.number_of_games}
        </p>
        <div className="flex items-center justify-between gap-2">
          <TeamHeader
            team={teamARef}
            href={
              !isStartgg && teamARef ? `/${config.slug}/team/${teamARef.id}` : null
            }
            dim={finished && match.winner_id !== teamARef?.id}
          />

          <div className="shrink-0 px-2 text-center">
            {finished || running ? (
              <>
                <p className="text-3xl font-bold tabular-nums">
                  {scoreA ?? 0}
                  <span className="px-1.5 text-muted">–</span>
                  {scoreB ?? 0}
                </p>
                {running ? (
                  <p className="mt-1 inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-black text-on-live bg-live">
                    LIVE
                  </p>
                ) : (
                  <p className="mt-1 text-xs font-semibold text-muted">
                    <Tr k="final" />
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm font-semibold">
                {match.begin_at ? <LocalTime iso={match.begin_at} /> : "TBD"}
              </p>
            )}
          </div>

          <TeamHeader
            team={teamBRef}
            href={
              !isStartgg && teamBRef ? `/${config.slug}/team/${teamBRef.id}` : null
            }
            dim={finished && match.winner_id !== teamBRef?.id}
          />
        </div>
        {streams.length > 0 && !finished && (
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {streams.slice(0, 4).map((s) => (
              <a
                key={s.raw_url}
                href={s.raw_url!}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-live px-3 py-1.5 text-xs font-bold text-on-live transition-opacity hover:opacity-90"
              >
                <Tr k="watch" />{s.language ? ` (${s.language.toUpperCase()})` : ""}
              </a>
            ))}
          </div>
        )}
      </header>

      {showMaps && (
        <section className="overflow-hidden rounded-xl border border-border-subtle bg-surface">
          <h2 className="border-b border-border-subtle bg-surface-hover/50 px-4 py-2.5 text-sm font-semibold">
            <Tr k={config.slug === "lol" ? "games" : "maps"} />
          </h2>
          <div className="divide-y divide-border-subtle">
            {match.games.map((g) => (
              <div key={g.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                <span className="w-14 shrink-0 text-xs font-semibold text-muted">
                  <Tr k={config.slug === "lol" ? "gameLabel" : "mapLabel"} /> {g.position}
                </span>
                {g.status === "finished" && g.winner?.id ? (
                  <span className="font-medium">
                    <Tr k="gameWinner" vars={{ team: nameOf(g.winner.id) }} />
                  </span>
                ) : g.status === "running" ? (
                  <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-black text-on-live bg-live">
                    <Tr k="inProgress" />
                  </span>
                ) : (
                  <span className="text-xs text-muted">
                    <Tr k="upcoming" />
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {!isStartgg &&
        (() => {
          const entries = [
            { team: teamARef, form: formA, recent: recentA },
            { team: teamBRef, form: formB, recent: recentB },
          ].filter((x) => x.recent !== null); // 取得失敗した側は欄ごと非表示
          if (entries.length === 0) return null;
          return (
            <section className="grid grid-cols-2 gap-3">
              {entries.map((x, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-border-subtle bg-surface px-4 py-3"
                >
                  <p className="mb-2 truncate text-xs font-semibold text-muted">
                    {x.team?.name ?? "TBD"} — <Tr k="last5Matches" />
                  </p>
                  {x.form.length === 0 ? (
                    <p className="text-xs text-muted">
                      <Tr k="noRecentMatches" />
                    </p>
                  ) : (
                    <div className="flex gap-1">
                      {x.form.map((r, j) => (
                        <span
                          key={j}
                          className={`flex h-6 w-6 items-center justify-center rounded text-[11px] font-bold ${
                            r === "勝"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "bg-surface-2 text-loser"
                          }`}
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </section>
          );
        })()}

      {h2h.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-semibold">
            <Tr k="headToHead" />
            <span className="ml-2 text-xs font-normal text-muted">
              {teamARef?.acronym ?? teamARef?.name} {h2hAWins} – {h2hBWins}{" "}
              {teamBRef?.acronym ?? teamBRef?.name}
            </span>
          </h2>
          <div className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border-subtle bg-surface">
            {h2h.slice(0, 3).map((m) => (
              <MatchRow key={m.id} match={m} gameSlug={config.slug} />
            ))}
          </div>
        </section>
      )}

      {!isStartgg && isWorldsMatch && (
        <FanMvpCard
          matchId={match.id}
          isFinished={match.status === "finished"}
          teamAName={teamARef?.name ?? "Team A"}
          teamBName={teamBRef?.name ?? "Team B"}
          teamAPlayers={ratingTeamAPlayers}
          teamBPlayers={ratingTeamBPlayers}
        />
      )}

      <section>
        <h2 className="mb-2 text-sm font-semibold">
          <Tr k="lineups" />
        </h2>
        {!isStartgg && !isWorldsMatch ? (
          <div className="grid grid-cols-2 gap-3">
            {[teamARef, teamBRef].map((t, i) =>
              t ? (
                <Link
                  key={i}
                  href={`/${config.slug}/team/${t.id}`}
                  className="rounded-xl border border-border-subtle bg-surface px-4 py-5 text-center text-sm font-medium text-muted transition-colors hover:text-foreground"
                >
                  <Tr k="viewRoster" vars={{ team: t.name }} />
                </Link>
              ) : (
                <div key={i} />
              )
            )}
          </div>
        ) : (
          <MatchLineups
            teamAName={teamARef?.name ?? "TBD"}
            teamBName={teamBRef?.name ?? "TBD"}
            teamAPlayers={isWorldsMatch ? ratingTeamAPlayers : (teamA?.players ?? [])}
            teamBPlayers={isWorldsMatch ? ratingTeamBPlayers : (teamB?.players ?? [])}
            teamABench={isWorldsMatch ? ratingTeamABench : []}
            teamBBench={isWorldsMatch ? ratingTeamBBench : []}
            ratingsMatchId={!isStartgg && isWorldsMatch && match.status === "finished" ? match.id : undefined}
          />
        )}
      </section>

      {!isStartgg && isWorldsMatch && (
        <PlayerRatingWidget
          matchId={match.id}
          isFinished={match.status === "finished"}
          beginAt={match.begin_at}
          teamAName={teamARef?.name ?? "Team A"}
          teamBName={teamBRef?.name ?? "Team B"}
          teamAPlayers={ratingTeamAPlayers}
          teamBPlayers={ratingTeamBPlayers}
          aiNote={aiMatchRating?.note}
          aiRatings={aiRatings}
        />
      )}
    </div>
  );
}
