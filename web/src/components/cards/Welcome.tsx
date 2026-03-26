"use client";

import { useEffect, useState } from "react";
import type { LandingContent } from "@/lib/content";
import { useAdmin } from "../admin/AdminContext";
import { useLanguage } from "@/components/language/LanguageContext";

type Props = { content: LandingContent["welcome"] };

export default function Welcome({ content }: Props) {
  const { isAuthenticated, teamId, password } = useAdmin();
  const { lang } = useLanguage();
  const [text, setText] = useState(content.body);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setText(content.body);
    setJustSaved(false);
  }, [content.body]);

  const handleSave = async () => {
    if (!isAuthenticated || !password) return;
    setSaveError(null);
    try {
      setSaving(true);
      const res = await fetch("/api/content/welcome.body", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          value: text,
          teamId: teamId ?? null,
          password,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const message = data?.details ?? data?.error ?? "Tallennus epäonnistui.";
        setSaveError(message);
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
      id="welcome"
      className="bg-white rounded-card shadow-card p-4 flex flex-col justify-between gap-3 col-span-1 sm:col-span-2 lg:col-span-5 min-h-[220px] h-full"
    >
      <h2 className="mb-2 text-xs font-semibold tracking-wide text-slate-500">
        {lang === "SV" ? "VÄLKOMMEN" : "TERVETULOA"}
      </h2>
      <div className="flex flex-col gap-3 flex-1">
        <div className="text-xs text-slate-600 max-h-32 scroll-y-hidden-bar pr-1">
          {isAuthenticated ? (
            <textarea
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setJustSaved(false);
              }}
              className="w-full bg-transparent resize-none outline-none text-xs text-slate-600 leading-relaxed"
              rows={4}
            />
          ) : (
            <p className="whitespace-pre-line">{content.body}</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 flex-wrap mt-auto">
          {isAuthenticated && (
            <div className="flex items-center gap-2">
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
                <span className="text-[11px] text-red-600">{saveError}</span>
              )}
            </div>
          )}
          <div className="flex justify-end flex-1">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-full bg-hoogeeBlue text-[11px] font-semibold text-white whitespace-nowrap px-4 py-1.5"
            >
              {lang === "SV" ? "Kom med!" : "Mukaan!"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
