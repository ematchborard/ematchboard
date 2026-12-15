// 各ゲームページ上部に出す、サーバー側で静的に描画される短い説明文(日本語/英語)。
// 試合カードはクライアント描画のため、当日の試合が無い時間帯にGooglebotが巡回すると
// 実質空ページに見えて「ソフト404」判定を受けた(2026-12-16)。このテキストは
// データ取得に依存しない固定文なので、常に最初のHTMLレスポンスに含まれる

export interface GameDescription {
  ja: string;
  en: string;
}

export const GAME_DESCRIPTIONS: Record<string, GameDescription> = {
  valorant: {
    ja: "VALORANTはRiot Games開発の5vs5タクティカルシューター。VCT Americas・EMEA・Pacific・ChinaのリーグとMasters、年間王者を決めるChampionsが主要大会です。",
    en: "VALORANT is Riot Games' 5v5 tactical shooter. The VCT Americas, EMEA, Pacific and China leagues feed into the international Masters events and the season-ending Champions.",
  },
  lol: {
    ja: "League of Legendsは5vs5のMOBA。韓国のLCK、中国のLPL、欧州のLEC、北米のLTAなど地域リーグがあり、春のMSIと秋のWorldsで世界一を争います。",
    en: "League of Legends is a 5v5 MOBA. Regional leagues like the LCK (Korea), LPL (China) and LEC (Europe) lead into MSI in spring and the Worlds Championship each fall.",
  },
  csgo: {
    ja: "Counter-Strike 2は5vs5の爆破/解除シューター。ESL Pro LeagueやBLAST Premierなどのリーグ戦に加え、Valve公認のMajor Championshipが最高峰の大会です。",
    en: "Counter-Strike 2 is a 5v5 bomb-defusal shooter. Leagues like ESL Pro League and BLAST Premier run year-round, with Valve-sponsored Majors as the top-tier events.",
  },
  dota2: {
    ja: "Dota 2は5vs5のMOBA。DPC各地域リーグを経て、年1回開催される賞金総額最大級の大会The International(TI)が頂点です。",
    en: "Dota 2 is a 5v5 MOBA. Regional DPC leagues lead up to The International (TI), the annual championship known for one of esports' largest prize pools.",
  },
  ow: {
    ja: "Overwatch 2は6vs6(現行フォーマット)のヒーローシューター。OWCS(Overwatch Champions Series)の地域大会を経てWorld Finalsで世界一を決めます。",
    en: "Overwatch 2 is a hero shooter. The Overwatch Champions Series (OWCS) runs regional tournaments that lead into the World Finals.",
  },
  r6siege: {
    ja: "Rainbow Six Siegeは5vs5の籠城/攻略シューター。各地域リーグを経て、年2回のSix Majorと年始のSix Invitationalが主要大会です。",
    en: "Rainbow Six Siege is a 5v5 tactical shooter. Regional leagues feed into the Six Major events and the Six Invitational each year.",
  },
  rl: {
    ja: "Rocket Leagueは車でサッカーをする3vs3対戦ゲーム。RLCS(Rocket League Championship Series)の地域大会を経て、World Championshipで世界一を決めます。",
    en: "Rocket League is 3v3 soccer with cars. The Rocket League Championship Series (RLCS) runs regional events leading into the World Championship.",
  },
  mlbb: {
    ja: "Mobile Legends: Bang Bangはスマホ向け5vs5 MOBA。各国のMPL(Mobile Legends Professional League)を経て、M Series World Championshipで世界一を争います。",
    en: "Mobile Legends: Bang Bang is a mobile 5v5 MOBA. National MPL leagues lead into the M Series World Championship.",
  },
  pubg: {
    ja: "PUBG: BATTLEGROUNDSは100人対戦のバトルロイヤル。地域リーグのPGS(PUBG Global Series)を経て、PGC(PUBG Global Championship)で世界一を決めます。",
    en: "PUBG: BATTLEGROUNDS is a 100-player battle royale. The PUBG Global Series (PGS) leads into the PUBG Global Championship (PGC).",
  },
  codmw: {
    ja: "Call of DutyはCDL(Call of Duty League)のシーズン戦を経て、年末のChampsで世界一を決める4vs5のシューターです。",
    en: "Call of Duty esports runs on the Call of Duty League (CDL) season, culminating in the Champs tournament.",
  },
  fifa: {
    ja: "EA Sports FCはサッカーゲームの公式eスポーツリーグ。FC Pro主催の大会でトッププレイヤーが競います。",
    en: "EA Sports FC esports is organized under FC Pro, where top players compete across the season.",
  },
  "starcraft-2": {
    ja: "StarCraft 2は1vs1のリアルタイムストラテジー。韓国のGSL(Global StarCraft II League)やIEM・ESLなどの大会が主要なシーンです。",
    en: "StarCraft 2 is a 1v1 real-time strategy game. Korea's GSL (Global StarCraft II League) and events like IEM and ESL make up the main competitive scene.",
  },
  smash: {
    ja: "Super Smash Bros. Ultimateは格闘アクションゲーム。EVOやGenesisなどの大型オフライン大会(メジャー)が世界中で開催されています。",
    en: "Super Smash Bros. Ultimate is a platform fighter. Major offline tournaments like EVO and Genesis anchor the global competitive calendar.",
  },
  sf6: {
    ja: "Street Fighter 6は1vs1の対戦格闘ゲーム。Capcom Pro TourのシリーズとEVOが主要大会です。",
    en: "Street Fighter 6 is a 1v1 fighting game. The Capcom Pro Tour series and EVO are the major competitive events.",
  },
};

export function getGameDescription(slug: string): GameDescription | undefined {
  return GAME_DESCRIPTIONS[slug];
}
