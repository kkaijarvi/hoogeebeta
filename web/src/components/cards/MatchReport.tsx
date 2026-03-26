"use client";

import { useEffect, useState } from "react";
import type { LandingContent } from "@/lib/content";
import { useAdmin } from "../admin/AdminContext";

type Props = { content: LandingContent["match-report"] };

export default function MatchReport({ content }: Props) {
  const { isAuthenticated, teamId, password } = useAdmin();
  const [author, setAuthor] = useState(content.author ?? "");
  const [text, setText] = useState(content.body);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setAuthor(content.author ?? "");
    setText(content.body);
    setJustSaved(false);
  }, [content.author, content.body]);

  const handleSave = async () => {
    if (!isAuthenticated || !password) return;
    setSaveError(null);
    try {
      setSaving(true);
      const t = teamId ?? null;
      const [bodyRes, authorRes] = await Promise.all([
        fetch("/api/content/match-report.body", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ value: text, teamId: t, password }),
        }),
        fetch("/api/content/match-report.author", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ value: author, teamId: t, password }),
        }),
      ]);
      if (bodyRes.ok && authorRes.ok) {
        setJustSaved(true);
      } else {
        const data = await bodyRes.json().catch(() => ({}));
        setSaveError(data?.details ?? data?.error ?? "Tallennus epäonnistui.");
        setJustSaved(false);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      id="match-report"
      className="bg-white rounded-card shadow-card p-4 flex flex-col gap-3 col-span-1 sm:col-span-1 lg:col-span-5"
    >
      <h2 className="mb-2 text-xs font-semibold tracking-wide text-slate-500">
        OTTELURAPORTTI
      </h2>
      <div className="text-xs text-slate-600">
        <span className="text-slate-600">Kirjoittanut: </span>
        {isAuthenticated ? (
          <input
            type="text"
            value={author}
            onChange={(e) => {
              setAuthor(e.target.value);
              setJustSaved(false);
            }}
            placeholder="Kirjoittajan nimi"
            className="bg-transparent border-b border-slate-300 outline-none px-0 py-0.5 min-w-[8rem] text-slate-700"
          />
        ) : (
          <span className="text-slate-700">{content.author || "\u00a0"}</span>
        )}
      </div>
      <div className="h-2" />
      <div className="text-xs text-slate-600 max-h-28 scroll-y-hidden-bar pr-1">
        {isAuthenticated ? (
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setJustSaved(false);
            }}
            className="w-full bg-transparent resize-none outline-none text-xs text-slate-600 leading-relaxed"
            rows={4}
            placeholder="Otteluraportti"
          />
        ) : (
          <p className="whitespace-pre-line">{content.body}</p>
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
            <span className="text-[11px] text-red-600">{saveError}</span>
          )}
        </div>
      )}
    </section>
  );
}
