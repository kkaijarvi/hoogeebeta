"use client";

import type { LandingContent } from "@/lib/content";
import { CLUB_CARD_IDS } from "@/lib/constants";
import CardGrid from "@/components/CardGrid";
import { LanguageProvider, useLanguage } from "@/components/language/LanguageContext";

type Props = {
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

function HeroTitle() {
  const { lang } = useLanguage();

  if (lang === "SV") {
    return (
      <h1 className="hero-title leading-none text-[40px] sm:text-[46px] lg:text-[52px] font-semibold tracking-[0.08em] text-hoogeeBlue">
        I HOOGEE
        <span className="hero-subtitle block text-slate-700 font-light tracking-[0.08em] text-[28px] sm:text-[32px] mt-1">
          ÄR DET BRA ATT VARA
        </span>
      </h1>
    );
  }

  return (
    <h1 className="hero-title leading-none text-[40px] sm:text-[46px] lg:text-[52px] font-semibold tracking-[0.08em] text-hoogeeBlue">
      HOOGEESSA
      <span className="hero-subtitle block text-slate-700 font-light tracking-[0.08em] text-[28px] sm:text-[32px] mt-1">
        ON HYVÄ OLLA
      </span>
    </h1>
  );
}

export default function LanguageRoot({ content }: Props) {
  return (
    <LanguageProvider>
      <div className="relative w-full max-w-6xl px-4 sm:px-8 lg:px-10 flex flex-col gap-6">
        <header className="relative z-10 flex flex-col gap-3">
          <HeroTitle />
          <LanguageSwitcher />
        </header>
        <CardGrid content={content} cardIds={CLUB_CARD_IDS} teamId={null} />
      </div>
    </LanguageProvider>
  );
}

