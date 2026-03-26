import { NextResponse } from "next/server";

/** Matinkylä, Espoo – koordinaatit sää-haulle */
const LAT = 60.1606;
const LON = 24.739;

export type WeatherApiResponse = {
  temp: string;
  place: string;
  date: string;
  weatherCode: number;
};

export async function GET() {
  try {
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", String(LAT));
    url.searchParams.set("longitude", String(LON));
    url.searchParams.set("current", "temperature_2m,weather_code");
    url.searchParams.set("timezone", "Europe/Helsinki");

    const res = await fetch(url.toString(), {
      next: { revalidate: 600 }, // 10 min cache
    });
    if (!res.ok) throw new Error("Sääpalvelu ei vastannut");

    const data = (await res.json()) as {
      current?: { temperature_2m?: number; weather_code?: number };
    };
    const temp = data.current?.temperature_2m ?? null;
    const weatherCode = data.current?.weather_code ?? 0;

    const tempStr =
      temp !== null ? `${Math.round(temp)}°` : "–";
    const now = new Date();
    const dateStr = now.toLocaleDateString("fi-FI", {
      day: "2-digit",
      month: "2-digit",
    });

    const body: WeatherApiResponse = {
      temp: tempStr,
      place: "Matinkylä",
      date: dateStr,
      weatherCode,
    };
    return NextResponse.json(body);
  } catch (e) {
    console.error("Weather API error:", e);
    return NextResponse.json(
      { error: "Sään haku epäonnistui" },
      { status: 502 }
    );
  }
}
