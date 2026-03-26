import { unstable_noStore } from "next/cache";
import { fetchLandingContentFromSupabase } from "./supabase";

/**
 * Sisältötyypit korttikohtaisesti. teamId = null → seuran etusivu, string → joukkuesivu.
 */
export type LandingContent = {
  "next-match": {
    opponent: string;
    venue: string;
    countdown: string;
  };
  news: { body: string };
  weather: { temp: string; place: string; date?: string };
  welcome: { body: string };
  results: { items: { match: string; score: string }[] };
  "player-of-the-week": {
    name: string;
    team: string;
    description: string;
    image?: string;
  };
  attendance: { percent: string; label: string };
  partners: {
    body: string;
    items: { src: string; alt: string }[];
  };
  "office-dashboard"?: {
    items: { id: string; title?: string; body: string }[];
  };
  "hallitus-dashboard"?: {
    items: { id: string; title?: string; body: string }[];
  };
  shop: {
    items: {
      label: string;
      image: string;
      description?: string;
      sizes?: string[];
      /** Kun annettu, näytetään värim valinta (Väri: valkoinen / hawai) ja kuvana valitun värin kuva */
      colors?: { name: string; image: string }[];
    }[];
  };
  "drift-shop": { body: string };
  announcements: { body: string };
  camps: { body: string };
  "football-school": { body: string };
  "hoogee-bonito": { body: string };
  "hoogee-femma": { body: string };
  "hoogee-story": { body: string };
  "hoogee-values": { body: string };
  strategy: { body: string };
  "koko-kyla-liikkuu": { body: string };
  office: { address: string; email: string };
  "next-practices": {
    opponent: string;
    venue: string;
    countdown: string;
    planUrl?: string;
  };
  "match-report": { body: string; author?: string };
  "coach-column": { body: string };
  "team-payments": { body: string };
  "monthly-calendar": { body: string };
  feedback: { body: string };
};

const defaultClubContent: LandingContent = {
  "next-match": {
    opponent: "T2013 - HYPS",
    venue: "MATINKYLÄ TN2",
    countdown: "12:10:08",
  },
  news: {
    body: "Kausi 2026 käynnissä. Uusi kausi on alkanut kaikilla ikäluokilla.",
  },
  weather: { temp: "-6°", place: "Matinkylä", date: "03.03." },
  welcome: {
    body: "Sinä ja perheesi olette lämpimästi tervetulleita tutustumaan seuraamme ja hauskaan seuratoimintaan.",
  },
  results: {
    items: [
      { match: "T2013 - HYPS", score: "2–1" },
      { match: "T2015 - EPS", score: "1–1" },
      { match: "P2014 - FC HONKA", score: "3–2" },
      { match: "P2013 - HJK", score: "0–0" },
    ],
  },
  "player-of-the-week": {
    name: "Amelié von Schantz",
    team: "T2013",
    description:
      "Ahkera harjoittelija ja kannustava joukkuetoveri. Amelié näyttää esimerkkiä harjoituksissa.",
    image: "/amelie.png",
  },
  attendance: { percent: "73", label: "Koko seuran tasolla." },
  partners: {
    body: "Lämmin kiitos kaikille yhteistyökumppaneillemme tuesta seuratoiminnalle.",
    items: [
      { src: "/intersport.png", alt: "Intersport" },
      { src: "/k-market_sorsakivi.png", alt: "K-Market Sorsakivi" },
      { src: "/lahitapiola.png", alt: "LähiTapiola" },
      { src: "/pihlajalinna.png", alt: "Pihlajalinna" },
    ],
  },
  "drift-shop": {
    body: "Laita vanhat ja hyväkuntoiset varusteet kiertoon! Tällä palstalla voit myydä pieneksi jääneitä vaatteita ja varusteita.",
  },
  announcements: {
    body: "Tämän viikon harjoitusajat ja kenttämuutokset. Muistathan lukea myös kausitiedotteen.",
  },
  camps: { body: "Leiripäivät ja -viikot loma-aikoina, ilmoittaudu mukaan." },
  "football-school": {
    body: "Perheen ihan ensimmäinen futiskokemus – tervetuloa aloittamaan harrastaminen!",
  },
  "hoogee-bonito": {
    body: "Koko seuralle avoin matalan kynnyksen pelitapahtuma, jossa nautitaan futiksesta ja hyvästä seurasta.",
  },
  "hoogee-femma": {
    body: "Hoogeen 5km lenkki juostaan taas ensi torstaina. Startti Mellstenin rannasta.",
  },
  "hoogee-story": {
    body: "Hoogee on perustettu vuonna 1980. Hoogeen tarina jatkuu uusien junnujen myötä joka vuosi.",
  },
  "hoogee-values": {
    body: "Hoogeen arvot: ilo, yhteisöllisyys ja pitkäjänteinen tekeminen – kentällä ja sen ulkopuolella.",
  },
  strategy: {
    body: "Seuran strategia: tarjota laadukasta valmennusta kaikille ikäluokille ja rakentaa vahvaa yhteisöä.",
  },
  "koko-kyla-liikkuu": {
    body: "Koko kylä liikkuu -ohjelma yhdistää seuran, perheet ja lähialueen toimijat liikkumaan yhdessä.",
  },
  office: { address: "Madetie 4A, 02170 ESPOO", email: "toimisto@hoogee.fi" },
  "next-practices": {
    opponent: "Harjoitus",
    venue: "Kenttä / sali",
    countdown: "–",
    planUrl: "",
  },
  "match-report": { body: "Viimeisimmän ottelun raportti tulee tähän.", author: "" },
  "coach-column": { body: "Valmentajan viesti joukkueelle." },
  "team-payments": { body: "Joukkueen maksutiedot ja maksuohjeet." },
  "monthly-calendar": { body: "Kuukauden tapahtumat ja harjoitusajat." },
  feedback: { body: "Palaute ja yhteydenotto." },
  "office-dashboard": {
    items: Array.from({ length: 12 }).map((_, idx) => ({
      id: `office-card-${idx + 1}`,
      title: "OTSIKKO",
      body:
        "Muokattava kortti toimistolle. Kirjoita tähän haluamasi sisältö, esim. prosessit, ohjeet tai työlistat.",
    })),
  },
  "hallitus-dashboard": {
    items: Array.from({ length: 12 }).map((_, idx) => ({
      id: `hallitus-card-${idx + 1}`,
      title: "OTSIKKO",
      body:
        "Muokattava kortti hallitukselle. Kirjoita tähän haluamasi sisältö.",
    })),
  },
  shop: {
    items: [
      { label: "Seurahuivi 18 €", image: "/kaulahuivi.png" },
      { label: "Pipo 10 €", image: "/pipo.png" },
      { label: "Lippis 18 €", image: "/lippis.png" },
      { label: "Uikkarit 10 €", image: "/speedo.png" },
      { label: "Bikinit 15 €", image: "/bikinit.png" },
      {
        label: "Rantapallo",
        image: "/rantapallohawai.png",
        colors: [
          { name: "valkoinen", image: "/rantapalloyksivärinen.png" },
          { name: "hawai", image: "/rantapallohawai.png" },
        ],
      },
    ],
  },
};

function ensureDefaultShopItems(base: LandingContent) {
  // Kun Supabase on käytössä, shop.items voi tulla kokonaan kannasta (ja ohittaa uudet oletustuotteet).
  // Lisätään uudet oletustuotteet varovasti, jos niitä ei vielä löydy listalta.
  const existing = base.shop?.items ?? [];
  const rantapalloIdx = existing.findIndex(
    (x) =>
      (x.label ?? "").toLowerCase().includes("rantapallo") ||
      (x.image ?? "").includes("rantapallohawai.png") ||
      (x.image ?? "").includes("rantapalloyksivärinen.png")
  );

  const rantapallo = defaultClubContent.shop.items.find((x) =>
    (x.label ?? "").toLowerCase().includes("rantapallo")
  );
  if (!rantapallo) return;

  // Jos rantapallo puuttuu kokonaan, lisätään se.
  if (rantapalloIdx < 0) {
    base.shop.items = [...existing, rantapallo];
    return;
  }

  // Jos rantapallo löytyy mutta värit puuttuvat / ovat vajaat, päivitetään se varovasti.
  const current = existing[rantapalloIdx];
  const next = [...existing];
  const currentColors = current?.colors ?? [];
  const defaultColors = rantapallo.colors ?? [];

  const byName = new Map<string, { name: string; image: string }>();
  for (const c of defaultColors) byName.set(c.name, c);
  for (const c of currentColors) byName.set(c.name, c);

  const mergedColors = Array.from(byName.values());
  const mergedImage = current.image || rantapallo.image;

  next[rantapalloIdx] = {
    ...current,
    image: mergedImage,
    colors: mergedColors.length ? mergedColors : undefined,
  };
  base.shop.items = next;
}

/** Staattinen joukkuekohtainen data (vaihe 3). Vaihe 4: korvataan Supabase-haulla. */
const teamContentOverrides: Partial<Record<string, Partial<LandingContent>>> = {
  T2013: {
    "next-match": {
      opponent: "T2013 - HYPS",
      venue: "MATINKYLÄ TN2",
      countdown: "12:10:08",
    },
    results: {
      items: [
        { match: "T2013 - HYPS", score: "2–1" },
        { match: "T2013 - EPS", score: "3–0" },
      ],
    },
    "player-of-the-week": {
      name: "Amelié von Schantz",
      team: "T2013",
      description: "Viikon pelaaja T2013-joukkueesta.",
      image: "/amelie.png",
    },
  },
};

export type GetLandingContentOptions = { teamId?: string | null };

/** Supabase-rivit → osittainen LandingContent (flat id "card.field" → nested). */
function rowsToContent(
  rows: { id: string; team_id: string | null; value: string }[],
  preferTeamId: string | null
): Partial<LandingContent> {
  const byKey: Record<string, { value: string; team_id: string | null }> = {};
  for (const row of rows) {
    const existing = byKey[row.id];
    const prefer = preferTeamId
      ? row.team_id === preferTeamId
      : (row.team_id === "" || row.team_id === null);
    if (!existing || prefer) byKey[row.id] = { value: row.value, team_id: row.team_id };
  }
  const out: Record<string, unknown> = {};
  for (const [id, { value }] of Object.entries(byKey)) {
    const [card, field] = id.split(".");
    if (!card || !field) continue;
    if (!out[card]) out[card] = {};
    const inner = out[card] as Record<string, unknown>;
    if (
      field === "items" &&
      (card === "results" ||
        card === "shop" ||
        card === "partners" ||
        card === "office-dashboard" ||
        card === "hallitus-dashboard")
    ) {
      try {
        inner[field] = JSON.parse(value);
      } catch {
        inner[field] = value;
      }
    } else {
      inner[field] = value;
    }
  }
  return out as Partial<LandingContent>;
}

/**
 * Hakee landing-sisällön. teamId = null/undefined → seuran sisältö.
 * Käyttää Supabasea jos konfiguroitu; muuten staattiset oletukset + joukkue-overridet.
 * Joukkuenäkymässä joukkueen ylikirjoitukset + puuttuvat kentät seuran oletuksista.
 */
export async function getLandingContent(
  options: GetLandingContentOptions = {}
): Promise<LandingContent> {
  unstable_noStore(); // Ei välimuistia – aina tuore data Supabasesta
  try {
    const { teamId } = options;
    const rows = await fetchLandingContentFromSupabase(teamId ?? null);
    let base: LandingContent;
    if (rows && rows.length > 0) {
      const fromDb = rowsToContent(rows, teamId ?? null);
      base = { ...defaultClubContent };
      (Object.keys(fromDb) as (keyof LandingContent)[]).forEach((key) => {
        if (fromDb[key] != null) {
          (base as Record<string, unknown>)[key] = fromDb[key];
        }
      });
    } else {
      base = { ...defaultClubContent };
      if (teamId && teamContentOverrides[teamId]) {
        const overrides = teamContentOverrides[teamId] as Partial<LandingContent>;
        (Object.keys(overrides) as (keyof LandingContent)[]).forEach((key) => {
          if (overrides[key] != null) {
            (base as Record<string, unknown>)[key] = overrides[key];
          }
        });
      }
    }
    ensureDefaultShopItems(base);
    return base;
  } catch {
    return { ...defaultClubContent };
  }
}
