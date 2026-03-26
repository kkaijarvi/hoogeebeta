"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type Language = "FI" | "SV";

type LanguageContextValue = {
  lang: Language;
  setLang: (lang: Language) => void;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

export function LanguageProvider({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const [lang, setLang] = useState<Language>("FI");

  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    // Jos LanguageProvider puuttuu (esim. joukkuenäkymissä),
    // käytetään oletuksena suomea eikä kaadeta sovellusta.
    return {
      lang: "FI",
      // No-op, koska varsinainen kielenvaihto tehdään vain providerin sisällä
      setLang: () => {},
    };
  }
  return ctx;
}

