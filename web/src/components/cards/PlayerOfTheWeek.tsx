"use client";

import { useCallback, useEffect, useState } from "react";
import type { LandingContent } from "@/lib/content";
import {
  DEFAULT_PLAYER_OF_WEEK_IMAGE,
  PLAYER_OF_WEEK_CUSTOM_IMAGE_TEAM,
} from "@/lib/constants";
import { useAdmin } from "../admin/AdminContext";

const POSITIVE_ADJECTIVES = [
  "ahkera",
  "avulias",
  "kannustava",
  "luotettava",
  "intohimoinen",
  "innokas",
  "motivoiva",
  "nöyrä",
  "positiivinen",
  "reilu",
  "rohkea",
  "sinnikäs",
  "tiimipelaaja",
  "urhea",
  "ystävällinen",
  "päättäväinen",
  "luova",
  "iloinen",
  "kärsivällinen",
  "vastuullinen",
];

type Props = { content: LandingContent["player-of-the-week"] };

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

export default function PlayerOfTheWeek({ content }: Props) {
  const { isAuthenticated, teamId, password } = useAdmin();
  const [name, setName] = useState(content.name);
  const [team, setTeam] = useState(content.team);
  const [description, setDescription] = useState(content.description);
  const [image, setImage] = useState(content.image ?? "");
  const [selectedAdjectives, setSelectedAdjectives] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  useEffect(() => {
    setName(content.name);
    setTeam(content.team);
    setDescription(content.description);
    setImage(content.image ?? "");
    setJustSaved(false);
  }, [content.name, content.team, content.description, content.image]);

  const toggleAdjective = useCallback((adj: string) => {
    setSelectedAdjectives((prev) => {
      if (prev.includes(adj)) return prev.filter((a) => a !== adj);
      if (prev.length >= 5) return prev;
      return [...prev, adj];
    });
    setGenerateError(null);
  }, []);

  const handleGenerateDescription = useCallback(async () => {
    if (selectedAdjectives.length !== 5 || !name.trim()) return;
    setGenerateError(null);
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/player-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          team: team.trim() || undefined,
          adjectives: selectedAdjectives,
        }),
      });
      const data = (await res.json()) as { description?: string; error?: string };
      if (!res.ok) {
        setGenerateError(data.error ?? "Kuvauksen generointi epäonnistui.");
        return;
      }
      if (data.description) {
        setDescription(data.description);
        setJustSaved(false);
      }
    } catch {
      setGenerateError("Kuvauksen generointi epäonnistui.");
    } finally {
      setGenerating(false);
    }
  }, [name, team, selectedAdjectives]);

  const handleSave = async () => {
    if (!isAuthenticated || !password) return;
    setSaveError(null);
    try {
      setSaving(true);
      const t = teamId ?? null;
      const [nameOk, teamOk, descOk, imageOk] = await Promise.all([
        saveField("player-of-the-week.name", name, t, password),
        saveField("player-of-the-week.team", team, t, password),
        saveField("player-of-the-week.description", description, t, password),
        saveField("player-of-the-week.image", image || "/amelie.png", t, password),
      ]);
      if (nameOk && teamOk && descOk && imageOk) {
        setJustSaved(true);
      } else {
        setSaveError("Tallennus epäonnistui.");
        setJustSaved(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const rawImage = (image && image.trim()) ? image.trim() : "/amelie.png";
  const displayImage =
    teamId === PLAYER_OF_WEEK_CUSTOM_IMAGE_TEAM
      ? rawImage
      : DEFAULT_PLAYER_OF_WEEK_IMAGE;

  return (
    <section
      id="player-of-the-week"
      className="bg-white rounded-card shadow-card p-4 flex flex-col gap-3 col-span-1 sm:col-span-2 lg:col-span-2 lg:row-span-2 lg:min-h-[260px]"
    >
      <h2 className="mb-2 text-xs font-semibold tracking-wide text-slate-500">
        VIIKON PELAAJA
      </h2>
      <div className="flex flex-row-reverse lg:flex-col items-stretch gap-3">
        <div className="flex-shrink-0 flex flex-col items-center lg:mt-auto gap-2">
          <img
            src={displayImage}
            alt={isAuthenticated ? "Esikatselu" : `Viikon pelaaja ${content.name}`}
            className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-xl object-cover bg-slate-100"
          />
          {isAuthenticated && (
            <input
              type="text"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="Kuvan URL (esim. /amelie.png)"
              className="w-full text-[10px] rounded border border-slate-200 px-2 py-1 text-slate-600"
            />
          )}
        </div>
        <div className={`text-xs pr-1 flex-1 min-h-0 flex flex-col ${isAuthenticated ? "min-w-0 max-w-[20rem] overflow-y-auto" : "max-w-[13rem] overflow-y-auto"}`}>
          {isAuthenticated ? (
            <div className="flex flex-col gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setJustSaved(false);
                }}
                placeholder="Nimi"
                className="rounded border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-900"
              />
              <input
                type="text"
                value={team}
                onChange={(e) => {
                  setTeam(e.target.value);
                  setJustSaved(false);
                }}
                placeholder="Joukkue"
                className="rounded border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-900"
              />
              <p className="text-[10px] font-medium text-slate-500 mt-1">
                Valitse viisi adjektiivia (valmentaja valitsee, tekoäly kirjoittaa kuvauksen)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {POSITIVE_ADJECTIVES.map((adj) => {
                  const selected = selectedAdjectives.includes(adj);
                  return (
                    <button
                      key={adj}
                      type="button"
                      onClick={() => toggleAdjective(adj)}
                      className={
                        "rounded-full px-2.5 py-1 text-[10px] font-medium transition " +
                        (selected
                          ? "bg-hoogeeBlue text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200")
                      }
                    >
                      {adj}
                    </button>
                  );
                })}
              </div>
              {selectedAdjectives.length > 0 && (
                <p className="text-[10px] text-slate-500">
                  Valittu: {selectedAdjectives.length}/5
                </p>
              )}
              <button
                type="button"
                onClick={handleGenerateDescription}
                disabled={
                  generating ||
                  selectedAdjectives.length !== 5 ||
                  !name.trim()
                }
                className="rounded-full bg-slate-700 text-white text-[11px] font-semibold px-3 py-1.5 disabled:opacity-50"
              >
                {generating
                  ? "Kirjoitetaan..."
                  : "Kirjoita kuvaus tekoälyllä (15 riviä)"}
              </button>
              {generateError && (
                <span className="text-[11px] text-red-600">{generateError}</span>
              )}
              <label className="text-[10px] text-slate-500 font-medium">
                Kuvaus (15 riviä)
              </label>
              <textarea
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setJustSaved(false);
                }}
                placeholder="Kuvaus – voi käyttää tekoälyä yllä"
                className="rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 min-h-[8rem] resize-y leading-relaxed whitespace-pre-wrap"
                rows={15}
              />
            </div>
          ) : (
            <>
              <p className="font-semibold text-slate-900">{content.name}</p>
              <p className="font-semibold text-slate-900 mt-1">{content.team}</p>
              <div className="h-2" />
              <p className="text-slate-600 whitespace-pre-line leading-relaxed">{content.description}</p>
            </>
          )}
        </div>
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

