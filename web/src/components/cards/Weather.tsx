"use client";

import { useEffect, useState } from "react";
import type { LandingContent } from "@/lib/content";
import { useLanguage } from "@/components/language/LanguageContext";

type Props = { content: LandingContent["weather"] };

const LAT = 60.1606;
const LON = 24.739;
const OPEN_METEO_URL = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,weather_code&timezone=Europe/Helsinki`;

type LiveWeather = { temp: string; place: string; date: string; weatherCode: number };

/** Open-Meteo weather_code → emoji (WMO codes) */
function weatherEmoji(code: number): string {
  if (code === 0) return "☀️";
  if (code <= 3) return "⛅";
  if (code <= 49) return "🌫️";
  if (code <= 67) return "🌧️";
  if (code <= 77) return "❄️";
  if (code <= 82) return "🌦️";
  if (code <= 86) return "🌨️";
  if (code <= 99) return "⛈️";
  return "☀️";
}

export default function Weather({ content }: Props) {
  const [live, setLive] = useState<LiveWeather | null>(null);
  const [loading, setLoading] = useState(true);
  const { lang } = useLanguage();

  useEffect(() => {
    let cancelled = false;
    fetch(OPEN_METEO_URL)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { current?: { temperature_2m?: number; weather_code?: number } } | null) => {
        if (cancelled || !data?.current) return;
        const temp = data.current.temperature_2m ?? null;
        const weatherCode = data.current.weather_code ?? 0;
        const now = new Date();
        setLive({
          temp: temp !== null ? `${Math.round(temp)}°` : "–",
          place: "Matinkylä",
          date: now.toLocaleDateString("fi-FI", { day: "2-digit", month: "2-digit" }),
          weatherCode,
        });
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const temp = live?.temp ?? content.temp;
  const place = live?.place ?? content.place;
  const date = live?.date ?? content.date ?? "";
  const emoji = live ? weatherEmoji(live.weatherCode) : "☀️";
  const title = lang === "SV" ? "VÄDER" : "SÄÄ";

  return (
    <section
      id="weather"
      className="relative bg-white rounded-card shadow-card p-4 flex flex-col gap-3 col-span-1 sm:col-span-1 lg:col-span-2"
    >
      <h2 className="mb-2 text-xs font-semibold tracking-wide text-slate-500">
        {title}
      </h2>
      <div className="flex flex-col flex-1">
        <div className="flex flex-1 items-center">
          {loading ? (
            <p className="text-4xl font-semibold text-pink-400 animate-pulse">
              …
            </p>
          ) : (
            <p className="text-4xl font-semibold text-pink-400">{temp}</p>
          )}
        </div>
        <div className="flex items-baseline justify-between text-xs text-slate-500">
          <p>{place}</p>
          <p>{date}</p>
        </div>
      </div>
      <div className="absolute right-3 top-3 text-3xl" aria-hidden>
        {emoji}
      </div>
    </section>
  );
}
