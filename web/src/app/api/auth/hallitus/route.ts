import { NextResponse } from "next/server";

const HALLITUS_PASSWORD = process.env.HALLITUS_PASSWORD ?? "";

export async function POST(req: Request) {
  let body: { password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Virheellinen pyyntö." },
      { status: 400 }
    );
  }

  const provided =
    typeof body?.password === "string" ? body.password.trim() : "";

  if (!HALLITUS_PASSWORD) {
    return NextResponse.json(
      { error: "Hallitus-sivun salasanaa ei ole asetettu (HALLITUS_PASSWORD)." },
      { status: 500 }
    );
  }

  if (provided !== HALLITUS_PASSWORD) {
    return NextResponse.json({ error: "Väärä salasana." }, { status: 401 });
  }

  return NextResponse.json({ ok: true });
}
