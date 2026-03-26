"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { TEAM_IMAGE_PATHS } from "@/lib/constants";

const STORAGE_KEY = "kategoriat-team-info";

type TeamInfo = {
  valmentajaName: string;
  valmentajaPhone: string;
  joukkueenjohtajaName: string;
  joukkueenjohtajaPhone: string;
};

function loadTeamInfo(teamId: string): TeamInfo {
  if (typeof window === "undefined")
    return { valmentajaName: "", valmentajaPhone: "", joukkueenjohtajaName: "", joukkueenjohtajaPhone: "" };
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}-${teamId}`);
    if (!raw) return { valmentajaName: "", valmentajaPhone: "", joukkueenjohtajaName: "", joukkueenjohtajaPhone: "" };
    const parsed = JSON.parse(raw) as Partial<TeamInfo>;
    return {
      valmentajaName: parsed.valmentajaName ?? "",
      valmentajaPhone: parsed.valmentajaPhone ?? "",
      joukkueenjohtajaName: parsed.joukkueenjohtajaName ?? "",
      joukkueenjohtajaPhone: parsed.joukkueenjohtajaPhone ?? "",
    };
  } catch {
    return { valmentajaName: "", valmentajaPhone: "", joukkueenjohtajaName: "", joukkueenjohtajaPhone: "" };
  }
}

function saveTeamInfo(teamId: string, info: TeamInfo) {
  try {
    localStorage.setItem(`${STORAGE_KEY}-${teamId}`, JSON.stringify(info));
  } catch {
    // ignore
  }
}

/** Kuva: /api/team-image/[teamId]. TEAM_IMAGE_PATHS ylikirjoittaa. */
function TeamCardImage({ teamId }: { teamId: string }) {
  const custom = TEAM_IMAGE_PATHS[teamId];
  const imageSrc = custom ?? `/api/team-image/${encodeURIComponent(teamId)}`;

  return (
    <Link
      href={`/joukkueet/${teamId}`}
      className="relative block aspect-[4/3] min-h-[120px] bg-slate-200 hover:bg-slate-300 overflow-hidden"
      aria-label={`Siirry joukkueen ${teamId} sivulle`}
    >
      <img
        src={imageSrc}
        alt=""
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <h2 className="absolute top-0 left-0 z-10 mt-2 ml-2 px-2 py-1 text-xs font-semibold tracking-wide text-slate-800 bg-white/80 backdrop-blur-[1px] rounded pointer-events-none">
        {teamId}
      </h2>
    </Link>
  );
}

type Props = {
  teams: readonly string[];
  /** Muokkaus vain ADMIN-kortista kirjautumalla; norminäkymässä vain nimi ja puhelin. */
  canEdit?: boolean;
};

export default function TeamCategoryList({ teams, canEdit = false }: Props) {
  const [infoByTeam, setInfoByTeam] = useState<Record<string, TeamInfo>>({});

  useEffect(() => {
    const next: Record<string, TeamInfo> = {};
    teams.forEach((id) => {
      next[id] = loadTeamInfo(id);
    });
    setInfoByTeam(next);
  }, [teams]);

  const updateTeam = useCallback((teamId: string, patch: Partial<TeamInfo>) => {
    setInfoByTeam((prev) => {
      const current = prev[teamId] ?? {
        valmentajaName: "",
        valmentajaPhone: "",
        joukkueenjohtajaName: "",
        joukkueenjohtajaPhone: "",
      };
      const next = { ...current, ...patch };
      saveTeamInfo(teamId, next);
      return { ...prev, [teamId]: next };
    });
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
      {teams.map((teamId) => {
        const info = infoByTeam[teamId] ?? {
          valmentajaName: "",
          valmentajaPhone: "",
          joukkueenjohtajaName: "",
          joukkueenjohtajaPhone: "",
        };
        return (
          <section
            key={teamId}
            className="rounded-card shadow-card border border-slate-200/60 overflow-hidden flex flex-col col-span-1 sm:col-span-1 lg:col-span-3 min-h-[280px]"
          >
            {/* Otsikko + taustakuva: kuva public/joukkueet/[teamId].png tai .jpg tai TEAM_IMAGE_PATHS */}
            <TeamCardImage teamId={teamId} />

            {/* Sisältö: VALMENTAJA + JOUKKUEENJOHTAJA – ei taustaa */}
            <div className="flex-1 flex flex-col gap-2 p-3 border-t border-slate-100/80">
              <div className="rounded-lg border border-slate-200/60 p-2">
                <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-slate-500">
                  VALMENTAJA
                </h3>
                <div className="flex flex-col gap-1">
                  {canEdit ? (
                    <>
                      <input
                        type="text"
                        value={info.valmentajaName}
                        onChange={(e) => updateTeam(teamId, { valmentajaName: e.target.value })}
                        placeholder="Nimi"
                        className="w-full rounded border border-slate-200 px-2 py-1 text-xs text-slate-800 placeholder:text-slate-400 bg-white/70"
                      />
                      <input
                        type="text"
                        inputMode="tel"
                        value={info.valmentajaPhone}
                        onChange={(e) => updateTeam(teamId, { valmentajaPhone: e.target.value })}
                        placeholder="Puhelinnumero"
                        className="w-full rounded border border-slate-200 px-2 py-1 text-xs text-slate-800 placeholder:text-slate-400 bg-white/70"
                      />
                    </>
                  ) : (
                    <p className="text-xs text-slate-600">
                      {[info.valmentajaName, info.valmentajaPhone].filter(Boolean).join(" · ") || "—"}
                    </p>
                  )}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200/60 p-2">
                <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-slate-500">
                  JOUKKUEENJOHTAJA
                </h3>
                <div className="flex flex-col gap-1">
                  {canEdit ? (
                    <>
                      <input
                        type="text"
                        value={info.joukkueenjohtajaName}
                        onChange={(e) => updateTeam(teamId, { joukkueenjohtajaName: e.target.value })}
                        placeholder="Nimi"
                        className="w-full rounded border border-slate-200 px-2 py-1 text-xs text-slate-800 placeholder:text-slate-400 bg-white/70"
                      />
                      <input
                        type="text"
                        inputMode="tel"
                        value={info.joukkueenjohtajaPhone}
                        onChange={(e) => updateTeam(teamId, { joukkueenjohtajaPhone: e.target.value })}
                        placeholder="Puhelinnumero"
                        className="w-full rounded border border-slate-200 px-2 py-1 text-xs text-slate-800 placeholder:text-slate-400 bg-white/70"
                      />
                    </>
                  ) : (
                    <p className="text-xs text-slate-600">
                      {[info.joukkueenjohtajaName, info.joukkueenjohtajaPhone].filter(Boolean).join(" · ") || "—"}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
