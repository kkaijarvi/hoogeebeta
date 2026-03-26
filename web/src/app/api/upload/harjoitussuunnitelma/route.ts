import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
const ALLOWED_EXT = [".pdf", ".jpeg", ".jpg", ".png"];

function getExt(mime: string, name: string): string {
  if (mime === "application/pdf") return ".pdf";
  if (mime === "image/jpeg" || mime === "image/jpg") return ".jpg";
  if (mime === "image/png") return ".png";
  const lower = name.toLowerCase();
  const found = ALLOWED_EXT.find((e) => lower.endsWith(e));
  return found ?? ".pdf";
}

function safeName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
}

export async function POST(req: NextRequest) {
  const teamId = req.nextUrl.searchParams.get("teamId") ?? "";
  const password = req.nextUrl.searchParams.get("password") ?? "";
  const expectedPassword = teamId.length > 0 ? teamId : "ADMIN";
  if (password.trim() !== expectedPassword) {
    return NextResponse.json({ error: "Virheellinen salasana." }, { status: 401 });
  }
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Virheellinen pyyntö." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "Tiedosto puuttuu." }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type) && !file.name) {
    return NextResponse.json(
      { error: "Sallittu vain PDF tai kuva (JPEG, PNG)." },
      { status: 400 }
    );
  }

  const ext = getExt(file.type, file.name);
  const base = safeName(path.basename(file.name, path.extname(file.name)) || "suunnitelma");
  const filename = `${teamId ? teamId + "-" : ""}${Date.now()}-${base}${ext}`;

  const dir = path.join(process.cwd(), "public", "harjoitukset");
  try {
    await mkdir(dir, { recursive: true });
  } catch (e) {
    console.error("mkdir harjoitukset", e);
    return NextResponse.json({ error: "Kansion luonti epäonnistui." }, { status: 500 });
  }

  const filePath = path.join(dir, filename);
  try {
    const bytes = await file.arrayBuffer();
    await writeFile(filePath, Buffer.from(bytes));
  } catch (e) {
    console.error("write file", e);
    return NextResponse.json({ error: "Tiedoston tallennus epäonnistui." }, { status: 500 });
  }

  const url = `/harjoitukset/${filename}`;
  return NextResponse.json({ url });
}
