import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { getSupabaseForAdmin } from "@/lib/supabase";

type Params = {
  params: {
    id: string;
  };
};

export async function PUT(req: NextRequest, { params }: Params) {
  const { id } = params;
  if (!id || !id.includes(".")) {
    return NextResponse.json({ error: "Virheellinen id." }, { status: 400 });
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Virheellinen pyyntö." }, { status: 400 });
  }

  const { value, teamId, password } = (payload ?? {}) as {
    value?: string;
    teamId?: string | null;
    password?: string;
  };

  if (typeof value !== "string") {
    return NextResponse.json({ error: "value puuttuu tai ei ole merkkijono." }, { status: 400 });
  }

  const trimmedValue = value.trim();
  const normalizedTeamId = typeof teamId === "string" && teamId.length ? teamId : null;
  const providedPassword = typeof password === "string" ? password.trim() : "";
  const expectedPassword = normalizedTeamId ?? "ADMIN";

  if (!providedPassword || providedPassword !== expectedPassword) {
    return NextResponse.json({ error: "Virheellinen salasana." }, { status: 401 });
  }

  const supabase = getSupabaseForAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase ei ole konfiguroitu." },
      { status: 500 }
    );
  }

  // Supabase PK (id, team_id) vaatii team_id NOT NULL → käytetään '' seuran sisällölle
  const dbTeamId = normalizedTeamId ?? "";

  const { error } = await supabase
    .from("landing_content")
    .upsert(
      {
        id,
        team_id: dbTeamId,
        value: trimmedValue,
      } as never,
      { onConflict: "id,team_id" } as never
    );

  if (error) {
    return NextResponse.json(
      { error: "Tallennus epäonnistui.", details: error.message },
      { status: 500 }
    );
  }

  revalidatePath("/");
  if (normalizedTeamId) {
    revalidatePath(`/joukkueet/${normalizedTeamId}`);
  }

  return NextResponse.json({ success: true });
}

