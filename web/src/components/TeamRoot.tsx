"use client";

import type { LandingContent } from "@/lib/content";
import { TEAM_CARD_IDS } from "@/lib/constants";
import CardGrid from "@/components/CardGrid";
import OfficeDashboard from "@/components/OfficeDashboard";
import HallitusDashboard from "@/components/HallitusDashboard";
import { LanguageProvider, useLanguage } from "@/components/language/LanguageContext";

type Props = {
  teamId: string;
  content: LandingContent;
};

function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();

  return (
    <div className="flex justify-end">
      <div className="inline-flex items-center rounded-full bg-transparent px-1.5 py-1 text-[11px] gap-1 border border-slate-200">
        <button
          type="button"
          onClick={() => setLang("FI")}
          className={
            "px-3 py-0.5 rounded-full font-semibold transition-colors " +
            (lang === "FI"
              ? "bg-hoogeeBlue text-white"
              : "bg-transparent text-hoogeeBlue hover:bg-slate-50")
          }
        >
          FI
        </button>
        <button
          type="button"
          onClick={() => setLang("SV")}
          className={
            "px-3 py-0.5 rounded-full font-semibold transition-colors " +
            (lang === "SV"
              ? "bg-hoogeeBlue text-white"
              : "bg-transparent text-hoogeeBlue hover:bg-slate-50")
          }
        >
          SV
        </button>
      </div>
    </div>
  );
}

function TeamHeroTitle({ teamId }: { teamId: string }) {
  const { lang } = useLanguage();
  const subtitle =
    lang === "SV" ? "LAGETS EGNA SIDA" : "JOUKKUEEN OMA SIVU";

  return (
    <h1 className="hero-title leading-none text-[40px] sm:text-[46px] lg:text-[52px] font-semibold tracking-[0.08em] text-hoogeeBlue">
      {teamId}
      <span className="hero-subtitle block text-slate-700 font-light tracking-[0.08em] text-[28px] sm:text-[32px] mt-1">
        {subtitle}
      </span>
    </h1>
  );
}

function OfficeHeroTitle() {
  return (
    <h1 className="hero-title leading-none text-[40px] sm:text-[46px] lg:text-[52px] font-semibold tracking-[0.08em] text-hoogeeBlue">
      TOIMISTO
      <span className="hero-subtitle block text-slate-700 font-light tracking-[0.08em] text-[28px] sm:text-[32px] mt-1">
        SEURAN SISÄINEN NÄKYMÄ
      </span>
    </h1>
  );
}

function HallitusHeroTitle() {
  return (
    <h1 className="hero-title leading-none text-[40px] sm:text-[46px] lg:text-[52px] font-semibold tracking-[0.08em] text-hoogeeBlue">
      HALLITUS
      <span className="hero-subtitle block text-slate-700 font-light tracking-[0.08em] text-[28px] sm:text-[32px] mt-1">
        SEURAN HALLITUS
      </span>
    </h1>
  );
}

export default function TeamRoot({ teamId, content }: Props) {
  const isOffice = teamId === "TOIMISTO";
  const isHallitus = teamId === "HALLITUS";

  return (
    <LanguageProvider>
      <div className="relative w-full max-w-6xl px-4 sm:px-8 lg:px-10 flex flex-col gap-6">
        {isOffice ? (
          <header className="relative z-10 flex flex-col gap-3">
            <OfficeHeroTitle />
            <LanguageSwitcher />
          </header>
        ) : isHallitus ? (
          <header className="relative z-10 flex flex-col gap-3">
            <HallitusHeroTitle />
            <LanguageSwitcher />
          </header>
        ) : (
          <header className="relative z-10 flex flex-col gap-3">
            <TeamHeroTitle teamId={teamId} />
            <LanguageSwitcher />
          </header>
        )}
        {isOffice ? (
          <OfficeDashboard content={content["office-dashboard"]} />
        ) : isHallitus ? (
          <HallitusDashboard content={content["hallitus-dashboard"]} />
        ) : (
          <CardGrid content={content} cardIds={TEAM_CARD_IDS} teamId={teamId} />
        )}
      </div>
    </LanguageProvider>
  );
}

