/** Joukkuelista – näytetään dropdownissa. */
export const TEAMS = [
  "T2020",
  "T2019",
  "T2018",
  "T2017",
  "T2016",
  "T2015",
  "T2014",
  "T2013",
  "T2012",
  "T2011",
  "P2020",
  "P2019",
  "P2018",
  "P2017",
  "P2016",
  "P2015",
  "P2014",
  "P2013",
  "P2012",
  "P2011",
  "EDARI",
  "HODARI",
  "WELLAMOT",
  "TORNADONNAT",
  "TOIMISTO",
  "HALLITUS",
] as const;

export type TeamId = (typeof TEAMS)[number] | "";

/** Joukkueet kategorioittain (etusivun Joukkueet-kortin linkit). */
export const TEAM_CATEGORIES = ["tytot", "pojat", "naiset", "miehet"] as const;
export type TeamCategory = (typeof TEAM_CATEGORIES)[number];

export const TEAMS_BY_CATEGORY: Record<TeamCategory, readonly string[]> = {
  tytot: ["T2020", "T2019", "T2018", "T2017", "T2016", "T2015", "T2014", "T2013", "T2012", "T2011"],
  pojat: ["P2020", "P2019", "P2018", "P2017", "P2016", "P2015", "P2014", "P2013", "P2012", "P2011"],
  naiset: ["TORNADONNAT", "WELLAMOT"],
  miehet: ["EDARI", "HODARI"],
};

/** Kategorian näyttönimi. */
export const TEAM_CATEGORY_LABELS: Record<TeamCategory, string> = {
  tytot: "TYTÖT",
  pojat: "POJAT",
  naiset: "NAISET",
  miehet: "MIEHET",
};

/**
 * Joukkuekuva kategoriasivun kortilla. Oletus: /img/joukkueet/[teamId].png
 * (laita kuva kansioon web/public/img/joukkueet/, esim. T2011.png).
 * Polku on /img/joukkueet/ ettei reitti /joukkueet/[teamId] kaapaa kuvaa.
 */
export const TEAM_IMAGE_PATHS: Partial<Record<string, string>> = {};

/** Viikon pelaaja -kortin oletuskuva kaikilla joukkueilla paitsi T2011. */
export const DEFAULT_PLAYER_OF_WEEK_IMAGE = "/viikonpelaajadefault.png";
/** Joukkue, jolla viikon pelaajalla näytetään oma kuva (ei oletuskuvaa). */
export const PLAYER_OF_WEEK_CUSTOM_IMAGE_TEAM = "T2011";

/** Seuran etusivun kortit (kaikki). */
export const CLUB_CARD_IDS = [
  "next-match",
  "results",
  "weather",
  "welcome",
  "news",
  "player-of-the-week",
  "fields",
  "announcements",
  "partners",
  "shop",
  "drift-shop",
  "attendance",
  "gallery",
  "camps",
  "football-school",
  "hoogee-bonito",
  "hoogee-femma",
  "hoogee-story",
  "hoogee-values",
  "strategy",
  "koko-kyla-liikkuu",
  "joukkueet",
  "office",
  "admin",
] as const;

/** Joukkuenäkymän kortit (sama järjestys kaikille joukkueille). */
export const TEAM_CARD_IDS = [
  "next-match",
  "next-practices",
  "weather",
  "match-report",
  "results",
  "player-of-the-week",
  "coach-column",
  "news",
  "attendance",
  "team-payments",
  "monthly-calendar",
  "feedback",
  "office",
  "admin",
] as const;

export const CARD_MENU_ITEMS: { id: string; label: string }[] = [
  { id: "", label: "Etusivu" },
  { id: "next-match", label: "Seuraava ottelu" },
  { id: "news", label: "Ajankohtaista" },
  { id: "weather", label: "Sää" },
  { id: "welcome", label: "Tervetuloa" },
  { id: "results", label: "Tulokset" },
  { id: "player-of-the-week", label: "Viikon pelaaja" },
  { id: "fields", label: "Kentät" },
  { id: "gallery", label: "Galleria" },
  { id: "attendance", label: "Kuukauden osallistumis%" },
  { id: "shop", label: "Shop" },
  { id: "drift-shop", label: "Drift Shop" },
  { id: "partners", label: "Yhteistyössä" },
  { id: "announcements", label: "Tiedotteet" },
  { id: "camps", label: "Leirit" },
  { id: "football-school", label: "Jalkapallokoulu (JPK)" },
  { id: "hoogee-bonito", label: "Hoogee Bonito" },
  { id: "hoogee-femma", label: "Hoogeen Femma" },
  { id: "hoogee-story", label: "Hoogeen tarina" },
  { id: "joukkueet", label: "Joukkueet" },
  { id: "office", label: "Toimisto" },
  { id: "admin", label: "Admin" },
  { id: "next-practices", label: "Seuraavat harjoitukset" },
  { id: "match-report", label: "Otteluraportti" },
  { id: "coach-column", label: "Valmentajan palsta" },
  { id: "team-payments", label: "Joukkueen maksut" },
  { id: "monthly-calendar", label: "Kuukausikalenteri" },
  { id: "feedback", label: "Palaute" },
];

export function getCardMenuItemsForIds(cardIds: readonly string[]) {
  return CARD_MENU_ITEMS.filter(
    (item) => item.id === "" || cardIds.includes(item.id)
  );
}
