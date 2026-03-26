"use client";

import { useEffect, useState } from "react";
import type { LandingContent } from "@/lib/content";
import { useAdmin } from "../admin/AdminContext";
import { useLanguage } from "@/components/language/LanguageContext";

type Props = { content: LandingContent["results"] };

/** Yksi rivi: "Ottelu - Vastustaja 2–1" → { match, score } */
function lineToItem(line: string): { match: string; score: string } {
  const t = line.trim();
  if (!t) return { match: "", score: "" };
  const lastSpace = t.lastIndexOf(" ");
  if (lastSpace === -1) return { match: t, score: "" };
  return {
    match: t.slice(0, lastSpace).trim(),
    score: t.slice(lastSpace + 1).trim(),
  };
}

function itemsToText(items: { match: string; score: string }[]): string {
  return items.map((i) => `${i.match} ${i.score}`.trim()).join("\n");
}

export default function Results({ content }: Props) {
  const { isAuthenticated, teamId, password } = useAdmin();
  const { lang } = useLanguage();
  const [text, setText] = useState(itemsToText(content.items));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setText(itemsToText(content.items));
    setJustSaved(false);
  }, [content.items]);

  const handleSave = async () => {
    if (!isAuthenticated || !password) return;
    setSaveError(null);
    const lines = text.split("\n").filter((l) => l.trim());
    const items = lines.map(lineToItem).filter((i) => i.match || i.score);
    try {
      setSaving(true);
      const res = await fetch("/api/content/results.items", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          value: JSON.stringify(items),
          teamId: teamId ?? null,
          password,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setSaveError(data?.details ?? data?.error ?? "Tallennus epäonnistui.");
        setJustSaved(false);
        return;
      }
      setJustSaved(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      id="results"
      className="bg-hoogeeBlue rounded-card shadow-card p-4 flex flex-col gap-3 col-span-1 sm:col-span-2 lg:col-span-5"
    >
      <h2 className="mb-2 text-xs font-semibold tracking-wide text-white/70">
        {lang === "SV" ? "RESULTAT" : "TULOKSET"}
      </h2>
      <div className="text-xs text-white/90 max-h-24 scroll-y-hidden-bar pr-1">
        {isAuthenticated ? (
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setJustSaved(false);
            }}
            className="w-full bg-white/90 text-slate-700 resize-none outline-none text-xs leading-relaxed placeholder:text-slate-400 rounded"
            rows={5}
            placeholder="Yksi rivi per ottelu: Ottelu - Vastustaja 2–1"
          />
        ) : (
          <ul className="space-y-1">
            {content.items.map((item, i) => (
              <li
                key={i}
                className="flex items-center justify-between"
              >
                <span>{item.match}</span>
                <span className="font-semibold text-pink-400">{item.score}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {isAuthenticated && (
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className={
              "rounded-full text-[11px] font-semibold px-3 py-1 disabled:opacity-50 " +
              (justSaved
                ? "bg-emerald-500 text-white"
                : "bg-hoogeeBlue text-white")
            }
          >
            {saving ? "Tallennetaan..." : justSaved ? "Tallennettu" : "Tallenna"}
          </button>
          {saveError && (
            <span className="text-[11px] text-red-200">{saveError}</span>
          )}
        </div>
      )}
    </section>
  );
}
