"use client";

import Link from "next/link";
import type { LandingContent } from "@/lib/content";
import { AdminProvider, useAdmin } from "./admin/AdminContext";
import TeamCategoryList from "./TeamCategoryList";
import InstagramCard from "./cards/InstagramCard";
import Office from "./cards/Office";
import Admin from "./cards/Admin";

type Props = {
  title: string;
  teams: readonly string[];
  officeContent: LandingContent["office"];
  planUrl: string;
};

function CategoryPageContent({ title, teams, officeContent, planUrl }: Props) {
  const { isAuthenticated } = useAdmin();
  return (
    <div className="w-full max-w-6xl px-4 sm:px-8 lg:px-10 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-hoogeeBlue tracking-wide mb-2">
          {title}
        </h1>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 mb-6"
          aria-label="Palaa etusivulle"
        >
          <span aria-hidden>←</span>
          <span>Etusivu</span>
        </Link>
      </div>

      {/* Korttigrid: 4 korttia rivissä, 3 riviä (sama tyyli kuin Toimisto-näkymä) */}
      <TeamCategoryList teams={teams} canEdit={isAuthenticated} />

      {/* Sama alarivi kuin etusivulla: Instagram, Toimisto, Admin */}
      <div className="w-full mt-6 pt-6 border-t border-slate-100">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
          <div className="col-span-1 sm:col-span-1 lg:col-span-3">
            <InstagramCard />
          </div>
          <div className="col-span-1 sm:col-span-2 lg:col-span-6">
            <Office content={officeContent} />
          </div>
          <div className="col-span-1 sm:col-span-2 lg:col-span-3">
            <Admin planUrl={planUrl} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CategoryPageWithFooter({
  title,
  teams,
  officeContent,
  planUrl,
}: Props) {
  return (
    <AdminProvider teamId={null}>
      <CategoryPageContent
        title={title}
        teams={teams}
        officeContent={officeContent}
        planUrl={planUrl}
      />
    </AdminProvider>
  );
}
