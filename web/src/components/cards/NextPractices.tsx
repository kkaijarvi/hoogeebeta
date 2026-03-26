"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { LandingContent } from "@/lib/content";
import { useAdmin } from "../admin/AdminContext";

const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];

type Props = { content: LandingContent["next-practices"] };

async function saveField(
  id: string,
  value: string,
  teamId: string | null,
  password: string
): Promise<boolean> {
  const res = await fetch(`/api/content/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      value: value.trim(),
      teamId,
      password,
    }),
  });
  return res.ok;
}

export default function NextPractices({ content }: Props) {
  const { isAuthenticated, teamId, password } = useAdmin();
  const [opponent, setOpponent] = useState(content.opponent);
  const [venue, setVenue] = useState(content.venue);
  const [countdown, setCountdown] = useState(content.countdown);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setOpponent(content.opponent);
    setVenue(content.venue);
    setCountdown(content.countdown);
  }, [content.opponent, content.venue, content.countdown]);

  const router = useRouter();

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      if (!isAuthenticated || !password || !teamId) return;
      const file = e.dataTransfer.files[0];
      if (!file) return;
      if (!ALLOWED_TYPES.includes(file.type)) {
        setUploadError("Sallittu vain PDF tai kuva (JPEG, PNG).");
        return;
      }
      setUploadError(null);
      setUploading(true);
      try {
        const formData = new FormData();
        formData.set("file", file);
        const params = new URLSearchParams({ teamId, password });
        const res = await fetch(`/api/upload/harjoitussuunnitelma?${params}`, {
          method: "POST",
          body: formData,
        });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok) {
          setUploadError(data.error ?? "Lataus epäonnistui.");
          return;
        }
        if (data.url) {
          const ok = await saveField(
            "next-practices.planUrl",
            data.url,
            teamId,
            password
          );
          if (ok) router.refresh();
          else setUploadError("Linkin tallennus epäonnistui.");
        }
      } catch {
        setUploadError("Lataus epäonnistui.");
      } finally {
        setUploading(false);
      }
    },
    [isAuthenticated, password, teamId, router]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const handleSave = async () => {
    if (!isAuthenticated || !password) return;
    setSaveError(null);
    try {
      setSaving(true);
      const ok =
        (await saveField("next-practices.opponent", opponent, teamId, password)) &&
        (await saveField("next-practices.venue", venue, teamId, password)) &&
        (await saveField("next-practices.countdown", countdown, teamId, password));
      if (!ok) {
        setSaveError("Tallennus epäonnistui.");
        setJustSaved(false);
        return;
      }
      setJustSaved(true);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const rawPlanUrl = (content.planUrl ?? "").trim();
  // Paikallinen tiedosto: polun tulee alkaa / (public-kansio). Ilman vinoviivaa linkki menee väärin.
  const planUrl =
    rawPlanUrl && !/^https?:\/\//i.test(rawPlanUrl) && !rawPlanUrl.startsWith("/")
      ? "/" + rawPlanUrl
      : rawPlanUrl;
  const hasPlanUrl = Boolean(planUrl);

  return (
    <section
      id="next-practices"
      className="col-span-1 sm:col-span-2 lg:col-span-5 bg-hoogeeBlue rounded-card shadow-card p-4 flex flex-col gap-3 justify-between"
    >
      <h2 className={`mb-2 text-xs font-semibold tracking-wide ${isAuthenticated ? "text-slate-700" : "text-white/70"}`}>
        SEURAAVAT HARJOITUKSET
      </h2>
      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2">
          {isAuthenticated ? (
            <input
              value={opponent}
              onChange={(e) => setOpponent(e.target.value)}
              className="flex-1 min-w-0 text-3xl font-semibold text-slate-900 bg-white/95 rounded px-2 py-1 placeholder:text-slate-500"
              placeholder="Harjoitus"
            />
          ) : (
            <p className="text-3xl font-semibold text-white">{content.opponent}</p>
          )}
          <div className="flex flex-col items-end gap-1 text-right">
            <p className={`text-[10px] uppercase tracking-wide ${isAuthenticated ? "text-slate-600" : "text-white/60"}`}>
              ALKAA
            </p>
            {isAuthenticated ? (
              <input
                value={countdown}
                onChange={(e) => setCountdown(e.target.value)}
                className="w-20 text-2xl font-semibold text-slate-900 bg-white/95 rounded px-1 py-0.5 text-right placeholder:text-slate-500"
                placeholder="–"
              />
            ) : (
              <p className="text-2xl font-semibold text-pink-400">
                {content.countdown}
              </p>
            )}
          </div>
        </div>
        {isAuthenticated ? (
          <input
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            className="mt-auto text-xs text-slate-900 bg-white/95 rounded px-2 py-1 placeholder:text-slate-500"
            placeholder="Kenttä / sali"
          />
        ) : (
          <p className="mt-auto text-xs text-white/70">{content.venue}</p>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 flex-wrap mt-auto pt-2">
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
                  : "bg-white text-hoogeeBlue hover:bg-white/90")
              }
            >
              {saving ? "Tallennetaan..." : justSaved ? "Tallennettu" : "Tallenna"}
            </button>
            {saveError && (
              <span className="text-[11px] text-red-100">{saveError}</span>
            )}
            {uploadError && (
              <span className="text-[11px] text-red-100">{uploadError}</span>
            )}
          </div>
        )}
        <div className="flex justify-end flex-1 items-center gap-2 min-w-0 flex-wrap">
          {mounted && isAuthenticated && (
            <div
              className={`rounded-lg border-2 border-dashed px-5 py-3 text-center min-w-[160px] transition-colors ${
                dragOver
                  ? "border-white bg-white/25"
                  : "border-white/80 bg-white/10"
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <span className="text-xs font-medium text-white block">
                {uploading ? "Tallennetaan tiedostoa…" : "Pudota tähän"}
              </span>
              <span className="text-[10px] text-white/80 block mt-1">
                PDF tai kuva
              </span>
            </div>
          )}
          {hasPlanUrl ? (
            <a
              href={planUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-full bg-hoogeeBlue text-[11px] font-semibold text-white whitespace-nowrap px-4 py-1.5 hover:bg-hoogeeBlue/90"
            >
              Harjoitussuunnitelma
            </a>
          ) : !(mounted && isAuthenticated) ? (
            <span className="text-[11px] text-white/50 italic">
              Harjoitussuunnitelma (aseta ADMIN-kortissa)
            </span>
          ) : null}
        </div>
      </div>
    </section>
  );
}
