"use client";

import { useEffect, useState } from "react";
import type { LandingContent } from "@/lib/content";
import { useAdmin } from "../admin/AdminContext";

type Props = { content: LandingContent["news"] };

export default function News({ content }: Props) {
  const { isAuthenticated, teamId, password } = useAdmin();
  const title = teamId ? "JOJON UUTISET" : "AJANKOHTAISTA";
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
      const res = await fetch("/api/content/news.body", {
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
      id="news"
      className="bg-white rounded-card shadow-card p-4 flex flex-col gap-3 col-span-1 sm:col-span-1 lg:col-span-5 min-h-[220px] h-full"
    >
      <h2 className="mb-2 text-xs font-semibold tracking-wide text-slate-500">
        {title}
      </h2>
      <div className="text-xs text-slate-600 max-h-32 scroll-y-hidden-bar pr-1 transition-all">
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
