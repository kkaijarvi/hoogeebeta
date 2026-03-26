import type { LandingContent } from "./content";
import { CARD_MENU_ITEMS } from "./constants";

const SECTION_LABEL_BY_ID = Object.fromEntries(
  CARD_MENU_ITEMS.map((item) => [item.id, item.label])
);

/** Kortit joiden sisältöä ei haeta (salasanasuojattu / ei hakusisältöä). */
const EXCLUDED_SECTION_IDS = new Set(["admin"]);

function collectText(acc: string[], value: unknown): void {
  if (value == null) return;
  if (typeof value === "string") {
    const t = value.trim();
    if (t) acc.push(t);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => {
      if (item && typeof item === "object")
        Object.values(item).forEach((v) => collectText(acc, v));
    });
    return;
  }
  if (typeof value === "object") {
    Object.values(value).forEach((v) => collectText(acc, v));
  }
}

/**
 * Kerää sivun kaiken haettavan tekstin osioittain (kortti-id → yhdistetty teksti).
 * Admin-kortti jätetään pois.
 */
export function contentToSearchEntries(
  content: LandingContent
): { sectionId: string; text: string }[] {
  const entries: { sectionId: string; text: string }[] = [];

  const cards: (keyof LandingContent)[] = [
    "welcome",
    "news",
    "announcements",
    "weather",
    "next-match",
    "next-practices",
    "results",
    "player-of-the-week",
    "attendance",
    "partners",
    "shop",
    "drift-shop",
    "camps",
    "football-school",
    "hoogee-bonito",
    "hoogee-femma",
    "hoogee-story",
    "hoogee-values",
    "strategy",
    "koko-kyla-liikkuu",
    "office",
    "match-report",
    "coach-column",
    "team-payments",
    "monthly-calendar",
    "feedback",
  ];

  if (content["office-dashboard"]) {
    cards.push("office-dashboard");
  }
  if (content["hallitus-dashboard"]) {
    cards.push("hallitus-dashboard");
  }

  for (const sectionId of cards) {
    if (EXCLUDED_SECTION_IDS.has(sectionId)) continue;

    const raw = content[sectionId as keyof LandingContent];
    if (raw == null) continue;

    const parts: string[] = [];
    collectText(parts, raw);
    const bodyText = parts.join(" ");
    const label = getSectionLabel(sectionId);
    const text = label ? `${label} ${bodyText}`.trim() : bodyText;
    if (text) {
      entries.push({ sectionId, text });
    }
  }

  return entries;
}

export function getSectionLabel(sectionId: string): string {
  return (SECTION_LABEL_BY_ID[sectionId] as string) ?? sectionId;
}

/**
 * Etsii tekstiä ja palauttaa snippetin (max pituus, keskitetty osumaan).
 */
export function getSnippet(fullText: string, query: string, maxLen = 120): string {
  const q = query.trim().toLowerCase();
  if (!q) return fullText.slice(0, maxLen);
  const lower = fullText.toLowerCase();
  const idx = lower.indexOf(q);
  if (idx < 0) return fullText.slice(0, maxLen);
  const start = Math.max(0, idx - Math.floor(maxLen / 2));
  const end = Math.min(fullText.length, start + maxLen);
  let snippet = fullText.slice(start, end);
  if (start > 0) snippet = "…" + snippet;
  if (end < fullText.length) snippet = snippet + "…";
  return snippet;
}
