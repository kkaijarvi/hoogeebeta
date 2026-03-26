"use client";

import { useEffect, useState } from "react";
import type { LandingContent } from "@/lib/content";
import { useAdmin } from "../admin/AdminContext";

type Props = { content: LandingContent["office"] };

export default function Office({ content }: Props) {
  const { isAuthenticated, teamId, password } = useAdmin();
  const [address, setAddress] = useState(content.address);
  const [email, setEmail] = useState(content.email);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setAddress(content.address);
    setEmail(content.email);
    setJustSaved(false);
  }, [content.address, content.email]);

  const handleSave = async () => {
    if (!isAuthenticated || !password) return;
    setSaveError(null);
    try {
      setSaving(true);
      const t = teamId ?? null;

      const [addrRes, emailRes] = await Promise.all([
        fetch("/api/content/office.address", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            value: address,
            teamId: t,
            password,
          }),
        }),
        fetch("/api/content/office.email", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            value: email,
            teamId: t,
            password,
          }),
        }),
      ]);

      if (addrRes.ok && emailRes.ok) {
        setJustSaved(true);
      } else {
        const addrData = await addrRes.json().catch(() => ({}));
        const emailData = await emailRes.json().catch(() => ({}));
        const message =
          addrData?.details ??
          addrData?.error ??
          emailData?.details ??
          emailData?.error ??
          "Tallennus epäonnistui.";
        setSaveError(message);
        setJustSaved(false);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      id="office"
      className="rounded-card shadow-card p-4 flex flex-col items-center justify-between gap-3 text-center col-span-1 sm:col-span-1 lg:col-span-3 h-full"
    >
      <h2 className="mb-2 text-xs font-semibold tracking-wide text-slate-500">
        TOIMISTO
      </h2>
      {isAuthenticated ? (
        <>
          <div className="w-full flex flex-col gap-2 text-xs text-slate-600">
            <textarea
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                setJustSaved(false);
              }}
              rows={2}
              className="w-full rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 bg-white/70 leading-relaxed resize-none"
              placeholder="Osoite"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setJustSaved(false);
              }}
              className="w-full rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 bg-white/70"
              placeholder="Sähköposti"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-center">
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
        </>
      ) : (
        <p className="text-xs text-slate-600 whitespace-pre-line">
          {address}
          {email && `\n${email}`}
        </p>
      )}
    </section>
  );
}

