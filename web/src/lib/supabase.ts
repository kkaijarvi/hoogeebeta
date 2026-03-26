/**
 * Supabase-client ja landing_content -haku.
 * Käytössä kun NEXT_PUBLIC_SUPABASE_URL ja NEXT_PUBLIC_SUPABASE_ANON_KEY on asetettu.
 */
import { createClient, SupabaseClient } from "@supabase/supabase-js";

function getSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

/** Jaettu Supabase-client myös admin-API-reiteille. */
export function getSupabaseForAdmin(): SupabaseClient | null {
  return getSupabase();
}

export type LandingContentRow = {
  id: string;
  team_id: string | null;
  value: string;
};

/**
 * Hakee landing_content -rivit: team_id = null (seura) ja halutessa team_id = teamId (joukkuenäkymä).
 * Palauttaa null jos Supabase ei ole konfiguroitu tai haku epäonnistuu.
 */
export async function fetchLandingContentFromSupabase(
  teamId: string | null
): Promise<LandingContentRow[] | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  // Seuran sisältö: team_id = '' (null ei mahdu PK:hon)
  const { data: clubRows, error: clubError } = await supabase
    .from("landing_content")
    .select("id, team_id, value")
    .eq("team_id", "");

  if (clubError) return null;
  const rows: LandingContentRow[] = [...(clubRows ?? [])];

  if (teamId) {
    const { data: teamRows, error: teamError } = await supabase
      .from("landing_content")
      .select("id, team_id, value")
      .eq("team_id", teamId);
    if (!teamError && teamRows?.length) rows.push(...teamRows);
  }

  return rows.length ? rows : null;
}

export type PlayerOfTheWeekSummary = {
  teamId: string;
  name: string;
  team: string;
  description: string;
  image: string;
};

/**
 * Hakee kaikkien joukkueiden viikon pelaajat (vain player-of-the-week.* rivit).
 * Palauttaa listan, jossa yksi entry per team_id.
 */
export async function fetchAllPlayersOfTheWeek(): Promise<
  PlayerOfTheWeekSummary[]
> {
  const supabase = getSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("landing_content")
    .select("id, team_id, value")
    .like("id", "player-of-the-week.%");

  if (error || !data) return [];

  const byTeam: Record<string, Partial<PlayerOfTheWeekSummary>> = {};

  for (const row of data) {
    const teamId = row.team_id || "";
    if (!teamId) continue; // ohitetaan seuran yleinen rivi, näytetään vain joukkuekohtaiset
    if (!byTeam[teamId]) {
      byTeam[teamId] = { teamId } as Partial<PlayerOfTheWeekSummary>;
    }
    const entry = byTeam[teamId];
    const field = row.id.split(".")[1];
    if (!field) continue;
    if (field === "name") entry.name = row.value;
    if (field === "team") entry.team = row.value;
    if (field === "description") entry.description = row.value;
    if (field === "image") entry.image = row.value;
  }

  return Object.values(byTeam)
    .map((p) => ({
      teamId: p.teamId ?? "",
      name: p.name ?? "",
      team: p.team ?? "",
      description: p.description ?? "",
      image: p.image && p.image.trim() ? p.image.trim() : "/amelie.png",
    }))
    .filter((p) => p.name || p.description || p.image);
}
