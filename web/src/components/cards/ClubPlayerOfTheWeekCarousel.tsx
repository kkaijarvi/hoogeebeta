"use client";

import { useEffect, useState } from "react";
import type { LandingContent } from "@/lib/content";
import {
  DEFAULT_PLAYER_OF_WEEK_IMAGE,
  PLAYER_OF_WEEK_CUSTOM_IMAGE_TEAM,
} from "@/lib/constants";
import {
  fetchAllPlayersOfTheWeek,
  type PlayerOfTheWeekSummary,
} from "@/lib/supabase";

type Props = {
  fallback?: LandingContent["player-of-the-week"];
};

export default function ClubPlayerOfTheWeekCarousel({ fallback }: Props) {
  const [players, setPlayers] = useState<PlayerOfTheWeekSummary[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let mounted = true;
    fetchAllPlayersOfTheWeek()
      .then((data) => {
        if (!mounted) return;
        if (data.length) {
          setPlayers(data);
        } else if (fallback) {
          setPlayers([
            {
              teamId: "",
              name: fallback.name,
              team: fallback.team,
              description: fallback.description,
              image: fallback.image ?? "/amelie.png",
            },
          ]);
        }
      })
      .catch(() => {
        if (!mounted || !fallback) return;
        setPlayers([
          {
            teamId: "",
            name: fallback.name,
            team: fallback.team,
            description: fallback.description,
            image: fallback.image ?? "/amelie.png",
          },
        ]);
      });

    return () => {
      mounted = false;
    };
  }, [fallback]);

  useEffect(() => {
    if (players.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % players.length);
    }, 10000);
    return () => window.clearInterval(id);
  }, [players.length]);

  const current =
    players.length > 0
      ? players[index % players.length]
      : fallback && {
          teamId: "",
          name: fallback.name,
          team: fallback.team,
          description: fallback.description,
          image: fallback.image ?? "/amelie.png",
        };

  if (!current) return null;

  const displayImage =
    current.teamId === PLAYER_OF_WEEK_CUSTOM_IMAGE_TEAM
      ? current.image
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
            alt={`Viikon pelaaja ${current.name}`}
            className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-xl object-cover bg-slate-100"
          />
          {current.team && (
            <p className="text-[11px] font-semibold text-slate-700">
              {current.team}
            </p>
          )}
        </div>
        <div className="text-xs pr-1 flex-1 min-h-0 overflow-y-auto max-w-[13rem]">
          {current.name && (
            <p className="font-semibold text-slate-900">{current.name}</p>
          )}
          {current.description && (
            <>
              <div className="h-2" />
              <p className="text-slate-600 whitespace-pre-line leading-relaxed">
                {current.description}
              </p>
            </>
          )}
        </div>
      </div>
      {players.length > 1 && (
        <div className="flex items-center justify-end gap-1">
          {players.map((p, i) => (
            <span
              key={`${p.teamId}-${i}`}
              className={
                "h-1.5 w-1.5 rounded-full transition-colors " +
                (i === index ? "bg-pink-400" : "bg-slate-300")
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}

