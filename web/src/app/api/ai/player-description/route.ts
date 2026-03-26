import { NextRequest, NextResponse } from "next/server";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

export async function POST(req: NextRequest) {
  if (!OPENAI_API_KEY?.trim()) {
    return NextResponse.json(
      {
        error:
          "OPENAI_API_KEY puuttuu. Lisää se tiedostoon web/.env.local (rivi: OPENAI_API_KEY=sk-...), hae avain platform.openai.com -sivulta ja käynnistä dev-palvelin uudelleen.",
      },
      { status: 503 }
    );
  }

  let body: { name?: string; team?: string; adjectives?: string[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Virheellinen pyyntö." },
      { status: 400 }
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const team = typeof body.team === "string" ? body.team.trim() : "";
  const adjectives = Array.isArray(body.adjectives)
    ? body.adjectives.filter((a): a is string => typeof a === "string").slice(0, 5)
    : [];

  if (!name || adjectives.length !== 5) {
    return NextResponse.json(
      { error: "Tarvitaan pelaajan nimi ja tasan viisi adjektiivia." },
      { status: 400 }
    );
  }

  const adjList = adjectives.join(", ");
  const teamInfo = team ? ` Joukkue: ${team}.` : "";

  const systemPrompt = `Olet nuorten urheilusivuston avustaja. Kirjoita suomeksi lyhyt, kannustava teksti (tasan 15 riviä), jossa selitetään miksi tämä pelaaja on valittu viikon pelaajaksi. Käytä annettuja adjektiiveja luonnollisesti. Tyyli: lämmin, positiivinen, nuorille sopiva. Älä käytä bullet-listoja, vain yhtenäinen teksti. Jokainen "rivi" on yksi lause tai lyhyt kappale.`;

  const userPrompt = `Pelaaja: ${name}.${teamInfo} Valitut adjektiivit: ${adjList}. Kirjoita 15 rivin kuvaus suomeksi.`;

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_tokens: 800,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("OpenAI error:", res.status, err);
      return NextResponse.json(
        { error: "Tekoälypalvelun virhe. Yritä myöhemmin uudelleen." },
        { status: 502 }
      );
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const description =
      data.choices?.[0]?.message?.content?.trim() ?? "";

    if (!description) {
      return NextResponse.json(
        { error: "Tyhjä vastaus tekoälyltä." },
        { status: 502 }
      );
    }

    return NextResponse.json({ description });
  } catch (e) {
    console.error("Player description AI error:", e);
    return NextResponse.json(
      { error: "Kuvauksen generointi epäonnistui." },
      { status: 500 }
    );
  }
}
