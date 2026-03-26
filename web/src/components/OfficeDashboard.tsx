"use client";

import { useEffect, useState } from "react";
import type { LandingContent } from "@/lib/content";
import { AdminProvider, useAdmin } from "./admin/AdminContext";
import Admin from "./cards/Admin";

type Props = {
  content: LandingContent["office-dashboard"] | undefined;
};

function OfficeDashboardInner({ content }: Props): JSX.Element {
  const { isAuthenticated, teamId, password } = useAdmin();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  // Käytetään Hoogee Bonito -kortin kokoluokkaa: lg:col-span-3
  const buildInitialItems = () =>
    content?.items && content.items.length >= 12
      ? content.items.slice(0, 12)
      : Array.from({ length: 12 }).map((_, idx) => ({
          id: `office-card-${idx + 1}`,
          title: "OTSIKKO",
          body:
            "Muokattava kortti toimistolle. Kirjoita tähän haluamasi sisältö, esim. prosessit, ohjeet tai työlistat.",
        }));

  const [items, setItems] = useState(buildInitialItems);

  useEffect(() => {
    setItems(buildInitialItems());
    setJustSaved(false);
  }, [content]);

  const handleSave = async () => {
    if (!isAuthenticated || !password) return;
    setSaveError(null);
    try {
      setSaving(true);
      const t = teamId ?? null;
      const res = await fetch("/api/content/office-dashboard.items", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          value: JSON.stringify(items),
          teamId: t,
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
    <div className="relative w-full max-w-6xl px-4 sm:px-8 lg:px-10 flex flex-col gap-6">
      <main className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
        {items.map((card, idx) => (
          <section
            key={card.id}
            className="rounded-card shadow-card p-4 flex flex-col gap-3 col-span-1 sm:col-span-1 lg:col-span-3 border border-slate-200/60 h-full min-h-[220px]"
          >
            {isAuthenticated ? (
              <input
                type="text"
                value={card.title ?? "OTSIKKO"}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setItems(next);
                  setJustSaved(false);
                }}
                className="mb-2 text-xs font-semibold tracking-wide text-slate-600 bg-white/70 border border-slate-200 rounded px-2 py-1"
              />
            ) : (
              <h2 className="mb-2 text-xs font-semibold tracking-wide text-slate-500">
                {card.title ?? "OTSIKKO"}
              </h2>
            )}
            {isAuthenticated ? (
              <textarea
                value={card.body}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...next[idx], body: e.target.value };
                  setItems(next);
                  setJustSaved(false);
                }}
                rows={4}
                className="w-full rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 bg-white/70 leading-relaxed resize-none"
              />
            ) : (
              <p className="text-xs text-slate-600 whitespace-pre-line">
                {card.body}
              </p>
            )}
          </section>
        ))}
      </main>

      {/* Admin-kortti erillisenä, ei vaikuta 4x3-korttigridiin */}
      <div className="relative z-10 flex justify-end">
        <div className="w-full sm:w-auto sm:max-w-sm">
          <Admin />
        </div>
      </div>

      {isAuthenticated && (
        <div className="mt-2 flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className={
              "rounded-full text-[11px] font-semibold px-3 py-1 disabled:opacity-50 " +
              (justSaved ? "bg-emerald-500 text-white" : "bg-hoogeeBlue text-white")
            }
          >
            {saving ? "Tallennetaan..." : justSaved ? "Tallennettu" : "Tallenna kaikki"}
          </button>
          {saveError && (
            <span className="text-[11px] text-red-600">{saveError}</span>
          )}
        </div>
      )}

    </div>
  );
}

export default function OfficeDashboard({ content }: Props): JSX.Element {
  return (
    <AdminProvider teamId="TOIMISTO">
      <OfficeDashboardInner content={content} />
    </AdminProvider>
  );
}

