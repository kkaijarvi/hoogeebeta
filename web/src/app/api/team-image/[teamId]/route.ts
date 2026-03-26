import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { join } from "path";

/** Turvallinen joukkueId (vain kirjaimet ja numerot). */
function safeTeamId(id: string): string | null {
  if (!/^[A-Za-z0-9]+$/.test(id) || id.length > 20) return null;
  return id;
}

/**
 * Palvelee joukkuekuvan public/img/joukkueet/[teamId].png tai .jpg.
 * Kutsutaankin esim. /api/team-image/T2011
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ teamId: string }> }
) {
  const { teamId } = await params;
  const safe = safeTeamId(teamId);
  if (!safe) return NextResponse.json({ error: "Invalid teamId" }, { status: 400 });

  const ext = [".png", ".jpg"] as const;
  const types: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg" };

  for (const base of [process.cwd(), join(process.cwd(), "web")]) {
    const publicDir = join(base, "public", "img", "joukkueet");
    for (const e of ext) {
      const filePath = join(publicDir, safe + e);
      try {
        const buf = await readFile(filePath);
        // HEIC/HEIF (iPhone) ei toimi selaimessa – älä palvele sitä PNG:nä
        const isHeic =
          buf[4] === 0x66 &&
          buf[5] === 0x74 &&
          buf[6] === 0x79 &&
          buf[7] === 0x70 &&
          (buf[8] === 0x68 && buf[9] === 0x65 && buf[10] === 0x69 && buf[11] === 0x63);
        if (isHeic) continue;
        // Tiedosto voi olla .png-päätteellä mutta sisältö JPEG (FF D8 FF)
        const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
        const contentType = isJpeg ? "image/jpeg" : types[e];
        return new NextResponse(buf, {
          headers: {
            "Content-Type": contentType,
            "Content-Length": String(buf.length),
            "Cache-Control": "public, max-age=86400",
          },
        });
      } catch {
        continue;
      }
    }
  }

  return new NextResponse(null, { status: 404 });
}
