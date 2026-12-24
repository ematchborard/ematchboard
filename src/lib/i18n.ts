"use client";

import { useCallback } from "react";
import { useLanguage } from "./follow";

// サイトUI文言の翻訳辞書。LANGS(lib/follow.ts)の8言語ぶん。
// 言語セレクトは元々「地域に近い大会を上位表示する」ためだけの設定だったが、
// 2026-12-20、emb_brand3の指示でUI文言自体も切り替える機能を追加した。
// {name}のようなプレースホルダはt(key,{name:"..."})で埋め込める。

export type Lang = "en" | "ja" | "ko" | "zh" | "pt" | "es" | "fr" | "de";

// Intl.DateTimeFormat/NumberFormatに渡すBCP47タグ(ブラウザのOS言語ではなく
// サイト上で選んだ言語を使うため、"undefined"のかわりにこれを渡す)
export const LOCALE_TAGS: Record<Lang, string> = {
  en: "en-US",
  ja: "ja-JP",
  ko: "ko-KR",
  zh: "zh-CN",
  pt: "pt-BR",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
};

type Dict = Record<string, Record<Lang, string>>;

const DICT: Dict = {
  home: { en: "Home", ja: "ホーム", ko: "홈", zh: "首页", pt: "Início", es: "Inicio", fr: "Accueil", de: "Start" },
  following: { en: "Following", ja: "フォロー中", ko: "팔로잉", zh: "已关注", pt: "Seguindo", es: "Siguiendo", fr: "Suivis", de: "Gefolgt" },
  popularGames: { en: "Popular Games", ja: "人気のゲーム", ko: "인기 게임", zh: "热门游戏", pt: "Jogos Populares", es: "Juegos Populares", fr: "Jeux Populaires", de: "Beliebte Spiele" },
  teams: { en: "Teams", ja: "チーム", ko: "팀", zh: "战队", pt: "Equipes", es: "Equipos", fr: "Équipes", de: "Teams" },
  liveTournaments: { en: "Live tournaments", ja: "開催中の大会", ko: "진행 중인 대회", zh: "进行中的赛事", pt: "Torneios ao vivo", es: "Torneos en vivo", fr: "Tournois en direct", de: "Laufende Turniere" },
  searchGamesPlaceholder: { en: "Search games…", ja: "ゲームを検索…", ko: "게임 검색…", zh: "搜索游戏…", pt: "Buscar jogos…", es: "Buscar juegos…", fr: "Rechercher des jeux…", de: "Spiele suchen…" },
  noGamesFound: { en: "No games found", ja: "見つかりませんでした", ko: "게임을 찾을 수 없습니다", zh: "未找到游戏", pt: "Nenhum jogo encontrado", es: "No se encontraron juegos", fr: "Aucun jeu trouvé", de: "Keine Spiele gefunden" },
  allGamesCount: { en: "All games ({n})", ja: "すべてのゲーム ({n})", ko: "모든 게임 ({n})", zh: "全部游戏 ({n})", pt: "Todos os jogos ({n})", es: "Todos los juegos ({n})", fr: "Tous les jeux ({n})", de: "Alle Spiele ({n})" },
  followTitle: { en: "Follow", ja: "フォローする", ko: "팔로우", zh: "关注", pt: "Seguir", es: "Seguir", fr: "Suivre", de: "Folgen" },
  unfollowTitle: { en: "Unfollow", ja: "フォロー解除", ko: "팔로우 취소", zh: "取消关注", pt: "Deixar de seguir", es: "Dejar de seguir", fr: "Ne plus suivre", de: "Nicht mehr folgen" },
  followEmptySidebar: { en: "Tap ☆ to follow a game", ja: "☆を押してゲームをフォロー", ko: "☆를 눌러 게임을 팔로우", zh: "点击☆关注游戏", pt: "Toque em ☆ para seguir um jogo", es: "Toca ☆ para seguir un juego", fr: "Appuyez sur ☆ pour suivre un jeu", de: "Tippe auf ☆, um einem Spiel zu folgen" },
  followEmptyHome: {
    en: "Tap ☆ to follow games — they'll show up here",
    ja: "☆を押してゲームをフォローすると、ここに試合が並びます",
    ko: "☆를 눌러 게임을 팔로우하면 여기에 표시됩니다",
    zh: "点击☆关注游戏后会显示在这里",
    pt: "Toque em ☆ para seguir jogos — eles aparecerão aqui",
    es: "Toca ☆ para seguir juegos: aparecerán aquí",
    fr: "Appuyez sur ☆ pour suivre des jeux — ils apparaîtront ici",
    de: "Tippe auf ☆, um Spiele zu folgen — sie erscheinen dann hier",
  },

  tagline: { en: "Esports Schedules & Results", ja: "Esports Schedules & Results", ko: "Esports Schedules & Results", zh: "Esports Schedules & Results", pt: "Esports Schedules & Results", es: "Esports Schedules & Results", fr: "Esports Schedules & Results", de: "Esports Schedules & Results" },

  day: { en: "Day", ja: "日", ko: "일", zh: "日", pt: "Dia", es: "Día", fr: "Jour", de: "Tag" },
  week: { en: "Week", ja: "週", ko: "주", zh: "周", pt: "Semana", es: "Semana", fr: "Semaine", de: "Woche" },
  month: { en: "Month", ja: "月", ko: "월", zh: "月", pt: "Mês", es: "Mes", fr: "Mois", de: "Monat" },

  today: { en: "Today", ja: "今日", ko: "오늘", zh: "今天", pt: "Hoje", es: "Hoy", fr: "Aujourd'hui", de: "Heute" },
  tomorrow: { en: "Tomorrow", ja: "明日", ko: "내일", zh: "明天", pt: "Amanhã", es: "Mañana", fr: "Demain", de: "Morgen" },
  yesterday: { en: "Yesterday", ja: "昨日", ko: "어제", zh: "昨天", pt: "Ontem", es: "Ayer", fr: "Hier", de: "Gestern" },
  thisWeek: { en: "This week", ja: "今週", ko: "이번 주", zh: "本周", pt: "Esta semana", es: "Esta semana", fr: "Cette semaine", de: "Diese Woche" },
  thisMonth: { en: "This month", ja: "今月", ko: "이번 달", zh: "本月", pt: "Este mês", es: "Este mes", fr: "Ce mois-ci", de: "Diesen Monat" },

  noMatchesThisWeek: { en: "No matches this week", ja: "今週の試合はありません", ko: "이번 주 경기가 없습니다", zh: "本周没有比赛", pt: "Nenhuma partida esta semana", es: "No hay partidos esta semana", fr: "Aucun match cette semaine", de: "Keine Spiele diese Woche" },
  noMatchesThisDay: { en: "No matches on this day", ja: "この日の試合はありません", ko: "이 날짜의 경기가 없습니다", zh: "当日没有比赛", pt: "Nenhuma partida neste dia", es: "No hay partidos este día", fr: "Aucun match ce jour-là", de: "Keine Spiele an diesem Tag" },
  noTournamentsThisMonth: { en: "No tournaments this month", ja: "今月の大会はありません", ko: "이번 달 대회가 없습니다", zh: "本月没有赛事", pt: "Nenhum torneio este mês", es: "No hay torneos este mes", fr: "Aucun tournoi ce mois-ci", de: "Keine Turniere diesen Monat" },
  noScheduledMatches: { en: "No scheduled matches", ja: "予定されている試合はありません", ko: "예정된 경기가 없습니다", zh: "暂无赛程安排", pt: "Nenhuma partida agendada", es: "No hay partidos programados", fr: "Aucun match programmé", de: "Keine angesetzten Spiele" },
  noEventsInPeriod: { en: "No events in this period", ja: "この期間のイベントはありません", ko: "이 기간의 이벤트가 없습니다", zh: "该时间段内没有赛事", pt: "Nenhum evento neste período", es: "No hay eventos en este período", fr: "Aucun événement sur cette période", de: "Keine Events in diesem Zeitraum" },
  details: { en: "Details", ja: "詳細", ko: "상세정보", zh: "详情", pt: "Detalhes", es: "Detalles", fr: "Détails", de: "Details" },

  allMatches: { en: "All matches", ja: "すべての試合", ko: "모든 경기", zh: "全部比赛", pt: "Todas as partidas", es: "Todos los partidos", fr: "Tous les matchs", de: "Alle Spiele" },
  hideOtherGames: { en: "Hide other games ▴", ja: "他のゲームを隠す ▴", ko: "다른 게임 숨기기 ▴", zh: "隐藏其他游戏 ▴", pt: "Ocultar outros jogos ▴", es: "Ocultar otros juegos ▴", fr: "Masquer les autres jeux ▴", de: "Andere Spiele ausblenden ▴" },
  showOtherGames: { en: "Show other games ({n}) ▾", ja: "他のゲームを表示 ({n}) ▾", ko: "다른 게임 보기 ({n}) ▾", zh: "显示其他游戏 ({n}) ▾", pt: "Mostrar outros jogos ({n}) ▾", es: "Mostrar otros juegos ({n}) ▾", fr: "Afficher d'autres jeux ({n}) ▾", de: "Weitere Spiele anzeigen ({n}) ▾" },
  finished: { en: "Finished", ja: "終了", ko: "종료", zh: "已结束", pt: "Encerrado", es: "Finalizado", fr: "Terminé", de: "Beendet" },
  matchCountOne: { en: "{n} match", ja: "{n}試合", ko: "{n}경기", zh: "{n}场比赛", pt: "{n} partida", es: "{n} partido", fr: "{n} match", de: "{n} Spiel" },
  matchCountOther: { en: "{n} matches", ja: "{n}試合", ko: "{n}경기", zh: "{n}场比赛", pt: "{n} partidas", es: "{n} partidos", fr: "{n} matchs", de: "{n} Spiele" },

  todaysPick: { en: "Today's Pick", ja: "今日の注目", ko: "오늘의 주목", zh: "今日焦点", pt: "Destaque de Hoje", es: "Destacado de Hoy", fr: "Choix du Jour", de: "Heutiger Top-Pick" },
  viewMatch: { en: "View match →", ja: "試合ページを見る →", ko: "경기 페이지 보기 →", zh: "查看赛事页面 →", pt: "Ver partida →", es: "Ver partido →", fr: "Voir le match →", de: "Spiel ansehen →" },

  nextMatches: { en: "Next matches", ja: "次の試合", ko: "다음 경기", zh: "下场比赛", pt: "Próximas partidas", es: "Próximos partidos", fr: "Prochains matchs", de: "Nächste Spiele" },
  upcoming: { en: "Upcoming", ja: "今後の試合", ko: "예정된 경기", zh: "即将进行", pt: "Próximas", es: "Próximos", fr: "À venir", de: "Bevorstehend" },
  noUpcomingMatches: { en: "No upcoming matches", ja: "今後の試合はありません", ko: "예정된 경기가 없습니다", zh: "暂无即将进行的比赛", pt: "Nenhuma partida futura", es: "No hay próximos partidos", fr: "Aucun match à venir", de: "Keine bevorstehenden Spiele" },
  recentResults: { en: "Recent Results", ja: "最近の結果", ko: "최근 결과", zh: "近期战绩", pt: "Resultados Recentes", es: "Resultados Recientes", fr: "Résultats Récents", de: "Letzte Ergebnisse" },
  noRecentMatches: { en: "No recent matches", ja: "最近の試合はありません", ko: "최근 경기가 없습니다", zh: "暂无近期比赛", pt: "Nenhuma partida recente", es: "No hay partidos recientes", fr: "Aucun match récent", de: "Keine kürzlichen Spiele" },

  games: { en: "Games", ja: "ゲーム", ko: "게임", zh: "比赛场次", pt: "Partidas", es: "Partidas", fr: "Parties", de: "Spiele" },
  maps: { en: "Maps", ja: "マップ", ko: "맵", zh: "地图", pt: "Mapas", es: "Mapas", fr: "Cartes", de: "Maps" },
  gameLabel: { en: "Game", ja: "ゲーム", ko: "게임", zh: "局", pt: "Partida", es: "Partida", fr: "Partie", de: "Spiel" },
  mapLabel: { en: "Map", ja: "マップ", ko: "맵", zh: "地图", pt: "Mapa", es: "Mapa", fr: "Carte", de: "Map" },
  inProgress: { en: "In progress", ja: "進行中", ko: "진행 중", zh: "进行中", pt: "Em andamento", es: "En curso", fr: "En cours", de: "Laufend" },
  watch: { en: "Watch", ja: "視聴する", ko: "시청하기", zh: "观看", pt: "Assistir", es: "Ver", fr: "Regarder", de: "Ansehen" },
  last5Matches: { en: "Last 5 matches", ja: "直近5試合", ko: "최근 5경기", zh: "近5场比赛", pt: "Últimas 5 partidas", es: "Últimos 5 partidos", fr: "5 derniers matchs", de: "Letzte 5 Spiele" },
  final: { en: "Final", ja: "試合終了", ko: "경기 종료", zh: "已结束", pt: "Final", es: "Final", fr: "Terminé", de: "Endstand" },
  headToHead: { en: "Head to head", ja: "対戦成績", ko: "상대 전적", zh: "交手记录", pt: "Confronto direto", es: "Enfrentamientos directos", fr: "Face à face", de: "Direkter Vergleich" },
  lineups: { en: "Lineups", ja: "ラインナップ", ko: "라인업", zh: "阵容", pt: "Escalações", es: "Alineaciones", fr: "Compositions", de: "Aufstellungen" },
  noBracketData: { en: "No bracket or standings data available", ja: "トーナメント表・順位データがありません", ko: "대진표/순위 데이터가 없습니다", zh: "暂无对阵图或排名数据", pt: "Nenhum dado de chaveamento ou classificação disponível", es: "No hay datos de cuadro o clasificación disponibles", fr: "Aucune donnée de tableau ou de classement disponible", de: "Keine Turnierbaum- oder Tabellendaten verfügbar" },
  swissStage: { en: "Swiss Stage", ja: "スイスステージ", ko: "스위스 스테이지", zh: "瑞士轮阶段", pt: "Fase Suíça", es: "Fase Suiza", fr: "Phase Suisse", de: "Schweizer System" },
  roster: { en: "Roster", ja: "ロスター", ko: "로스터", zh: "阵容名单", pt: "Elenco", es: "Plantilla", fr: "Effectif", de: "Kader" },
  noRosterData: { en: "No roster data", ja: "ロスター情報がありません", ko: "로스터 정보가 없습니다", zh: "暂无阵容数据", pt: "Nenhum dado de elenco", es: "No hay datos de plantilla", fr: "Aucune donnée d'effectif", de: "Keine Kaderdaten" },
  catFps: { en: "FPS", ja: "FPS", ko: "FPS", zh: "FPS", pt: "FPS", es: "FPS", fr: "FPS", de: "FPS" },
  catMoba: { en: "MOBA", ja: "MOBA", ko: "MOBA", zh: "MOBA", pt: "MOBA", es: "MOBA", fr: "MOBA", de: "MOBA" },
  catBattleRoyale: { en: "Battle Royale", ja: "バトロワ", ko: "배틀로얄", zh: "大逃杀", pt: "Battle Royale", es: "Battle Royale", fr: "Battle Royale", de: "Battle Royale" },
  catFighting: { en: "Fighting", ja: "格闘", ko: "격투", zh: "格斗", pt: "Luta", es: "Lucha", fr: "Combat", de: "Kampfspiele" },
  catRacingSports: { en: "Racing & Sports", ja: "レース・スポーツ", ko: "레이싱 & 스포츠", zh: "竞速与体育", pt: "Corrida e Esportes", es: "Carreras y Deportes", fr: "Course et Sport", de: "Renn- & Sportspiele" },
  catStrategy: { en: "Strategy", ja: "ストラテジー", ko: "전략", zh: "策略", pt: "Estratégia", es: "Estrategia", fr: "Stratégie", de: "Strategie" },
  catOther: { en: "Other", ja: "その他", ko: "기타", zh: "其他", pt: "Outros", es: "Otros", fr: "Autres", de: "Sonstige" },
  resultsLabel: { en: "Results", ja: "結果", ko: "결과", zh: "结果", pt: "Resultados", es: "Resultados", fr: "Résultats", de: "Ergebnisse" },
  advances: { en: "ADVANCES", ja: "勝ち抜け", ko: "진출", zh: "晋级", pt: "AVANÇAM", es: "AVANZAN", fr: "QUALIFIÉS", de: "WEITER" },
  eliminated: { en: "ELIMINATED", ja: "敗退", ko: "탈락", zh: "淘汰", pt: "ELIMINADOS", es: "ELIMINADOS", fr: "ÉLIMINÉS", de: "AUSGESCHIEDEN" },
  upperBracket: { en: "Upper Bracket", ja: "勝者側トーナメント", ko: "승자조", zh: "胜者组", pt: "Chave Superior", es: "Cuadro Superior", fr: "Tableau des gagnants", de: "Gewinnerrunde" },
  lowerBracket: { en: "Lower Bracket", ja: "敗者側トーナメント", ko: "패자조", zh: "败者组", pt: "Chave Inferior", es: "Cuadro Inferior", fr: "Tableau des perdants", de: "Verliererrunde" },
  noTeamData: { en: "No team data available", ja: "チーム情報がありません", ko: "팀 정보가 없습니다", zh: "暂无战队数据", pt: "Nenhum dado de equipe disponível", es: "No hay datos de equipos disponibles", fr: "Aucune donnée d'équipe disponible", de: "Keine Teamdaten verfügbar" },
  teamsCount: { en: "Teams ({n})", ja: "出場チーム ({n})", ko: "참가 팀 ({n})", zh: "参赛战队 ({n})", pt: "Equipes ({n})", es: "Equipos ({n})", fr: "Équipes ({n})", de: "Teams ({n})" },
  overview: { en: "Overview", ja: "概要", ko: "개요", zh: "概览", pt: "Visão geral", es: "Resumen", fr: "Aperçu", de: "Übersicht" },
  bracket: { en: "Bracket", ja: "トーナメント表", ko: "대진표", zh: "对阵图", pt: "Chaveamento", es: "Cuadro", fr: "Tableau", de: "Turnierbaum" },
  scheduleResults: { en: "Schedule & Results", ja: "日程・結果", ko: "일정 및 결과", zh: "赛程与结果", pt: "Calendário e Resultados", es: "Calendario y Resultados", fr: "Calendrier et Résultats", de: "Spielplan & Ergebnisse" },
  viewRoster: { en: "View {team}'s roster", ja: "{team} のロスターを見る", ko: "{team}의 로스터 보기", zh: "查看 {team} 的阵容", pt: "Ver elenco do {team}", es: "Ver plantilla de {team}", fr: "Voir l'effectif de {team}", de: "Kader von {team} ansehen" },
  gameWinner: { en: "{team} win", ja: "{team}の勝利", ko: "{team} 승리", zh: "{team} 获胜", pt: "{team} venceu", es: "{team} ganó", fr: "{team} gagne", de: "{team} gewinnt" },

  sourceLine: { en: "Source: PandaScore", ja: "データ提供: PandaScore", ko: "제공: PandaScore", zh: "数据来源：PandaScore", pt: "Fonte: PandaScore", es: "Fuente: PandaScore", fr: "Source : PandaScore", de: "Quelle: PandaScore" },
  allTimesIn: { en: "All times: {zone}", ja: "すべての時刻：{zone}", ko: "모든 시간: {zone}", zh: "所有时间均为：{zone}", pt: "Todos os horários: {zone}", es: "Todas las horas: {zone}", fr: "Heures affichées : {zone}", de: "Alle Zeiten: {zone}" },
  about: { en: "About", ja: "About", ko: "About", zh: "About", pt: "About", es: "About", fr: "About", de: "About" },
  contact: { en: "Contact", ja: "Contact", ko: "Contact", zh: "Contact", pt: "Contact", es: "Contact", fr: "Contact", de: "Contact" },
  privacyPolicy: { en: "Privacy Policy", ja: "Privacy Policy", ko: "Privacy Policy", zh: "Privacy Policy", pt: "Privacy Policy", es: "Privacy Policy", fr: "Privacy Policy", de: "Privacy Policy" },

  themeToggleAria: { en: "Switch theme", ja: "テーマを切り替え", ko: "테마 전환", zh: "切换主题", pt: "Alternar tema", es: "Cambiar tema", fr: "Changer de thème", de: "Thema wechseln" },
  settingsAria: { en: "Language & timezone settings", ja: "言語・タイムゾーン設定", ko: "언어 및 시간대 설정", zh: "语言和时区设置", pt: "Configurações de idioma e fuso horário", es: "Configuración de idioma y zona horaria", fr: "Paramètres de langue et de fuseau horaire", de: "Sprach- und Zeitzoneneinstellungen" },
  autoTz: { en: "Auto ({zone})", ja: "自動（{zone}）", ko: "자동 ({zone})", zh: "自动（{zone}）", pt: "Automático ({zone})", es: "Automático ({zone})", fr: "Auto ({zone})", de: "Automatisch ({zone})" },

  tz_Asia_Tokyo: { en: "Japan Time", ja: "日本時間", ko: "일본 시간", zh: "日本时间", pt: "Horário do Japão", es: "Hora de Japón", fr: "Heure du Japon", de: "Japan-Zeit" },
  tz_Asia_Seoul: { en: "Korea Time", ja: "韓国時間", ko: "한국 시간", zh: "韩国时间", pt: "Horário da Coreia", es: "Hora de Corea", fr: "Heure de Corée", de: "Korea-Zeit" },
  tz_Asia_Shanghai: { en: "China Time", ja: "中国時間", ko: "중국 시간", zh: "中国时间", pt: "Horário da China", es: "Hora de China", fr: "Heure de Chine", de: "China-Zeit" },
  tz_UTC: { en: "UTC", ja: "標準時", ko: "협정 세계시", zh: "标准时间", pt: "UTC", es: "UTC", fr: "UTC", de: "UTC" },
  tz_Europe_London: { en: "UK Time", ja: "イギリス時間", ko: "영국 시간", zh: "英国时间", pt: "Horário do Reino Unido", es: "Hora del Reino Unido", fr: "Heure du Royaume-Uni", de: "UK-Zeit" },
  tz_Europe_Berlin: { en: "Central Europe Time", ja: "中央ヨーロッパ時間", ko: "중앙유럽 시간", zh: "中欧时间", pt: "Horário da Europa Central", es: "Hora de Europa Central", fr: "Heure d'Europe centrale", de: "Mitteleuropäische Zeit" },
  tz_America_New_York: { en: "US Eastern Time", ja: "アメリカ東部時間", ko: "미국 동부 시간", zh: "美国东部时间", pt: "Horário do Leste dos EUA", es: "Hora del Este de EE. UU.", fr: "Heure de l'Est des États-Unis", de: "US-Ostküstenzeit" },
  tz_America_Los_Angeles: { en: "US Pacific Time", ja: "アメリカ太平洋時間", ko: "미국 태평양 시간", zh: "美国太平洋时间", pt: "Horário do Pacífico dos EUA", es: "Hora del Pacífico de EE. UU.", fr: "Heure du Pacifique des États-Unis", de: "US-Pazifikzeit" },
  tz_America_Sao_Paulo: { en: "Brazil Time", ja: "ブラジル時間", ko: "브라질 시간", zh: "巴西时间", pt: "Horário de Brasília", es: "Hora de Brasil", fr: "Heure du Brésil", de: "Brasilien-Zeit" },

  regionalPin: { en: "Ranked higher for your selected language/region", ja: "選択した言語/地域に近い大会", ko: "선택한 언어/지역과 가까운 대회", zh: "根据所选语言/地区优先显示", pt: "Destacado para seu idioma/região", es: "Destacado para tu idioma/región", fr: "Mis en avant pour votre langue/région", de: "Für deine Sprache/Region hervorgehoben" },
  languageSelectTitle: { en: "Shows tournaments near your region higher (does not change site language)", ja: "お住まいの地域に近い大会を上位表示します", ko: "내 지역과 가까운 대회를 상위에 표시합니다", zh: "优先显示您所在地区附近的赛事", pt: "Mostra torneios da sua região em destaque", es: "Muestra torneos cercanos a tu región primero", fr: "Met en avant les tournois proches de votre région", de: "Zeigt Turniere aus deiner Region bevorzugt an" },
};

export type DictKey = keyof typeof DICT;

export function useT(): (key: DictKey, vars?: Record<string, string | number>) => string {
  const { lang } = useLanguage();
  return useCallback(
    (key, vars) => {
      const entry = DICT[key];
      let s = entry?.[lang as Lang] ?? entry?.en ?? String(key);
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          s = s.replace(`{${k}}`, String(v));
        }
      }
      return s;
    },
    [lang]
  );
}

export function localeTag(lang: string): string {
  return LOCALE_TAGS[lang as Lang] ?? "en-US";
}
