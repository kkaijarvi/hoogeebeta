import type { LandingContent } from "@/lib/content";
import { useLanguage } from "@/components/language/LanguageContext";

type Props = { content: LandingContent["next-match"] };

function formatCountdown(raw: string): string {
  // Odotettu muoto: HH:MM:SS tai H:MM:SS
  const match = raw.match(/^(\d+):([0-5]\d):([0-5]\d)$/);
  if (!match) return raw;

  const hoursTotal = Number.parseInt(match[1] ?? "0", 10);
  const minutes = Number.parseInt(match[2] ?? "0", 10);
  const seconds = Number.parseInt(match[3] ?? "0", 10);

  const totalMinutes = hoursTotal * 60 + minutes + Math.round(seconds / 60);
  const days = Math.floor(totalMinutes / (24 * 60));
  const remainingMinutesAfterDays = totalMinutes - days * 24 * 60;
  const hours = Math.floor(remainingMinutesAfterDays / 60);
  const mins = remainingMinutesAfterDays - hours * 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  parts.push(`${hours}h`);
  parts.push(`${mins}min`);

  return parts.join(" ");
}

export default function NextMatch({ content }: Props) {
  const { lang } = useLanguage();
  const title = lang === "SV" ? "NÄSTA MATCH" : "SEURAAVA OTTELU";
  const startsLabel = lang === "SV" ? "STARTAR" : "ALKAA";
  const inLabel = lang === "SV" ? "OM" : "PÄÄSTÄ";

  return (
    <section
      id="next-match"
      className="col-span-1 sm:col-span-2 lg:col-span-5 bg-hoogeeBlue rounded-card shadow-card p-4 flex flex-col gap-3"
    >
      <h2 className="mb-2 text-xs font-semibold tracking-wide text-white/70">
        {title}
      </h2>
      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2">
          <p className="text-3xl font-semibold text-white">{content.opponent}</p>
          <div className="flex flex-col items-end gap-1 text-right">
            <p className="text-[10px] uppercase tracking-wide text-white/60">
              {startsLabel}
            </p>
            <p className="text-2xl font-semibold text-pink-400">
              {formatCountdown(content.countdown)}
            </p>
            <p className="text-[10px] uppercase tracking-wide text-white/60">
              {inLabel}
            </p>
          </div>
        </div>
        <p className="mt-auto text-xs text-white/70">{content.venue}</p>
      </div>
    </section>
  );
}
