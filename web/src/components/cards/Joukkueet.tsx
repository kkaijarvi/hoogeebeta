"use client";

import Link from "next/link";
import {
  TEAM_CATEGORIES,
  TEAM_CATEGORY_LABELS,
  type TeamCategory,
} from "@/lib/constants";

export default function Joukkueet() {
  return (
    <section
      id="joukkueet"
      className="bg-white rounded-card shadow-card p-4 flex flex-col gap-3 col-span-1 sm:col-span-2 lg:col-span-3 h-full"
    >
      <h2 className="mb-2 text-xs font-semibold tracking-wide text-slate-500">
        JOUKKUEET
      </h2>
      <div className="grid grid-cols-2 gap-2 flex-1 min-h-0 place-content-start">
        {TEAM_CATEGORIES.map((category: TeamCategory) => (
          <Link
            key={category}
            href={`/kategoriat/${category}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center aspect-square max-w-[5.5rem] w-full rounded-lg border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200 transition text-[11px] font-semibold tracking-wide text-center leading-tight"
          >
            {TEAM_CATEGORY_LABELS[category]}
          </Link>
        ))}
      </div>
    </section>
  );
}
