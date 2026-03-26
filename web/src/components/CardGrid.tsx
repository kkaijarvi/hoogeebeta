"use client";

import React, { useEffect, useRef, useState } from "react";
import type { LandingContent } from "@/lib/content";
import NextMatch from "./cards/NextMatch";
import NextPractices from "./cards/NextPractices";
import News from "./cards/News";
import Weather from "./cards/Weather";
import Welcome from "./cards/Welcome";
import Results from "./cards/Results";
import PlayerOfTheWeek from "./cards/PlayerOfTheWeek";
import ClubPlayerOfTheWeekCarousel from "./cards/ClubPlayerOfTheWeekCarousel";
import Fields from "./cards/Fields";
import Gallery from "./cards/Gallery";
import Attendance from "./cards/Attendance";
import Shop from "./cards/Shop";
import DriftShop from "./cards/DriftShop";
import ShopExpanded from "./shop/ShopExpanded";
import DriftShopExpanded from "./drift-shop/DriftShopExpanded";
import Partners from "./cards/Partners";
import Announcements from "./cards/Announcements";
import Camps from "./cards/Camps";
import FootballSchool from "./cards/FootballSchool";
import HoogeeBonito from "./cards/HoogeeBonito";
import HoogeeFemma from "./cards/HoogeeFemma";
import HoogeeStory from "./cards/HoogeeStory";
import HoogeeValues from "./cards/HoogeeValues";
import Strategy from "./cards/Strategy";
import KokoKylaLiikkuu from "./cards/KokoKylaLiikkuu";
import Joukkueet from "./cards/Joukkueet";
import Office from "./cards/Office";
import Admin from "./cards/Admin";
import InstagramCard from "./cards/InstagramCard";
import MatchReport from "./cards/MatchReport";
import CoachColumn from "./cards/CoachColumn";
import TeamPayments from "./cards/TeamPayments";
import MonthlyCalendar from "./cards/MonthlyCalendar";
import Feedback from "./cards/Feedback";
import { AdminProvider } from "./admin/AdminContext";

const CARD_ID_TO_COMPONENT: Record<
  string,
  React.ComponentType<{ content?: unknown }>
> = {
  "next-match": NextMatch,
  "next-practices": NextPractices,
  news: News,
  weather: Weather,
  welcome: Welcome,
  results: Results,
  "player-of-the-week": PlayerOfTheWeek,
  fields: Fields,
  gallery: Gallery,
  attendance: Attendance,
  shop: Shop,
  "drift-shop": DriftShop,
  partners: Partners,
  announcements: Announcements,
  camps: Camps,
  "football-school": FootballSchool,
  "hoogee-bonito": HoogeeBonito,
  "hoogee-femma": HoogeeFemma,
  "hoogee-story": HoogeeStory,
  "hoogee-values": HoogeeValues,
  strategy: Strategy,
  "koko-kyla-liikkuu": KokoKylaLiikkuu,
  joukkueet: Joukkueet,
  office: Office,
  admin: Admin,
  "match-report": MatchReport,
  "coach-column": CoachColumn,
  "team-payments": TeamPayments,
  "monthly-calendar": MonthlyCalendar,
  feedback: Feedback,
} as Record<string, React.ComponentType<{ content?: unknown }>>;

type Props = {
  content: LandingContent;
  cardIds: readonly string[];
  /** null = seuran etusivu, string = joukkuenäkymä */
  teamId?: string | null;
};

export default function CardGrid({ content, cardIds, teamId = null }: Props) {
  const ids = Array.from(cardIds);
  const items: React.ReactNode[] = [];
  const [expandedWelcome, setExpandedWelcome] = useState(false);
  const [expandedNews, setExpandedNews] = useState(false);
  const [expandedAnnouncements, setExpandedAnnouncements] = useState(false);
  const [expandedShop, setExpandedShop] = useState(false);
  const [expandedDriftShop, setExpandedDriftShop] = useState(false);
  const expandedContentRef = useRef<HTMLDivElement>(null);
  const isExpanded =
    expandedWelcome ||
    expandedNews ||
    expandedAnnouncements ||
    expandedShop ||
    expandedDriftShop;

  useEffect(() => {
    if (!isExpanded) return;
    const scrollToTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    };
    const id = setTimeout(scrollToTop, 50);
    return () => clearTimeout(id);
  }, [isExpanded]);

  let i = 0;

  while (i < ids.length) {
    const id = ids[i];
    const nextId = ids[i + 1];
    const isFieldsThenAnnouncements =
      id === "fields" && nextId === "announcements";

    if (isFieldsThenAnnouncements) {
      const contentRecord = content as Record<string, unknown>;
      const announcementsContent =
        (contentRecord.announcements as LandingContent["announcements"] | undefined) ??
        { body: "" };
      items.push(
        <div
          key="fields-announcements"
          className="col-span-1 sm:col-span-2 lg:col-span-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-3 sm:gap-4"
        >
          <Fields embedded />
          <div
            className="cursor-pointer min-h-[220px]"
            onClick={() => {
              setExpandedAnnouncements(true);
              setExpandedWelcome(false);
              setExpandedNews(false);
              setExpandedShop(false);
              setExpandedDriftShop(false);
            }}
          >
            <Announcements content={announcementsContent} embedded />
          </div>
        </div>
      );
      i += 2;
      continue;
    }

    // Erikoisrivi: tyhjä + Toimisto + Admin (alin rivi leveällä skaalalla)
    if (id === "office" && nextId === "admin") {
      const contentRecord = content as Record<string, unknown>;
      const officeContent = contentRecord.office as LandingContent["office"];
      const nextPracticesContent = contentRecord["next-practices"] as
        | LandingContent["next-practices"]
        | undefined;
      const planUrl = nextPracticesContent?.planUrl ?? "";

      items.push(
        <div
          key="office-admin-row"
          className="col-span-1 sm:col-span-2 lg:col-span-12"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
            {/* Instagram-kortti: sama leveys kuin strategia-kortilla (3/12) */}
            <div className="col-span-1 sm:col-span-1 lg:col-span-3">
              <InstagramCard />
            </div>
            {/* Toimisto: yhtä leveä kuin Hoogee Femma + Hoogeen Tarina (6/12) */}
            <div className="col-span-1 sm:col-span-2 lg:col-span-6">
              <Office content={officeContent} />
            </div>
            {/* Admin: sama leveys kuin Hoogeen arvot -kortilla (3/12) */}
            <div className="col-span-1 sm:col-span-2 lg:col-span-3">
              <Admin planUrl={planUrl} />
            </div>
          </div>
        </div>
      );

      i += 2;
      continue;
    }

    if (id === "player-of-the-week" && !teamId) {
      const cardContent = (content as Record<string, unknown>)[id] as
        | LandingContent["player-of-the-week"]
        | undefined;
      items.push(
        <ClubPlayerOfTheWeekCarousel
          key={id}
          fallback={cardContent}
        />
      );
      i += 1;
      continue;
    }

    const Component = CARD_ID_TO_COMPONENT[id];
    if (!Component) {
      i += 1;
      continue;
    }

    // Erikoiskäsittely: Tervetuloa-kortti avaa ison kortin
    if (id === "welcome") {
      const cardContent = (content as Record<string, unknown>)[id];
      const props =
        cardContent !== undefined ? { content: cardContent } : {};
      items.push(
        <div
          key={id}
          className="cursor-pointer col-span-1 sm:col-span-2 lg:col-span-5"
          onClick={() => {
            setExpandedWelcome(true);
            setExpandedNews(false);
            setExpandedAnnouncements(false);
            setExpandedShop(false);
            setExpandedDriftShop(false);
          }}
        >
          <Component {...props} />
        </div>
      );
      i += 1;
      continue;
    }

    // Erikoiskäsittely: Ajankohtaista-kortti avaa ison kortin
    if (id === "news") {
      const cardContent = (content as Record<string, unknown>)[id];
      const props =
        cardContent !== undefined ? { content: cardContent } : {};
      items.push(
        <div
          key={id}
          className="cursor-pointer col-span-1 sm:col-span-1 lg:col-span-5"
          onClick={() => {
            setExpandedNews(true);
            setExpandedWelcome(false);
            setExpandedAnnouncements(false);
            setExpandedShop(false);
            setExpandedDriftShop(false);
          }}
        >
          <Component {...props} />
        </div>
      );
      i += 1;
      continue;
    }

    // Erikoiskäsittely: Shop-kortti avaa Shop-näkymän (tuotteet, koko, lisää koriin)
    if (id === "shop") {
      const cardContent = (content as Record<string, unknown>)[id];
      const props =
        cardContent !== undefined ? { content: cardContent } : {};
      items.push(
        <div
          key={id}
          className="cursor-pointer col-span-1 sm:col-span-1 lg:col-span-4"
          onClick={() => {
            setExpandedShop(true);
            setExpandedWelcome(false);
            setExpandedNews(false);
            setExpandedAnnouncements(false);
            setExpandedDriftShop(false);
          }}
        >
          <Component {...props} />
        </div>
      );
      i += 1;
      continue;
    }

    // Erikoiskäsittely: Drift Shop -kortti avaa kategoriat + 16 ilmoituspaikkaa
    if (id === "drift-shop") {
      const cardContent = (content as Record<string, unknown>)[id];
      const props =
        cardContent !== undefined ? { content: cardContent } : {};
      items.push(
        <div
          key={id}
          className="cursor-pointer col-span-1 sm:col-span-2 lg:col-span-4"
          onClick={() => {
            setExpandedDriftShop(true);
            setExpandedWelcome(false);
            setExpandedNews(false);
            setExpandedAnnouncements(false);
            setExpandedShop(false);
          }}
        >
          <Component {...props} />
        </div>
      );
      i += 1;
      continue;
    }

    // Erikoisrivi: 4 Hoogee-korttia + Strategy + KokoKylaLiikkuu, kaksi riviä samalla korkeudella
    const secondFromBottomRowIds = [
      "hoogee-bonito",
      "hoogee-femma",
      "hoogee-story",
      "hoogee-values",
      "strategy",
      "koko-kyla-liikkuu",
      "joukkueet",
    ] as const;
    const isSecondFromBottomBlock =
      !teamId &&
      id === secondFromBottomRowIds[0] &&
      secondFromBottomRowIds.every(
        (cid, idx) => ids[i + idx] === cid
      );
    if (isSecondFromBottomBlock) {
      const contentRecord = content as Record<string, unknown>;
      items.push(
        <div
          key="hoogee-strategy-rows"
          className="col-span-1 sm:col-span-2 lg:col-span-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 grid-rows-2 gap-3 sm:gap-4 items-stretch min-h-[440px]"
        >
          {secondFromBottomRowIds.map((cid) => {
            const Comp = CARD_ID_TO_COMPONENT[cid];
            const cardContent = contentRecord[cid];
            const props =
              cardContent !== undefined ? { content: cardContent } : {};
            return (
              <div
                key={cid}
                className="col-span-1 sm:col-span-1 lg:col-span-3 h-full min-h-0"
              >
                {Comp && <Comp {...props} />}
              </div>
            );
          })}
        </div>
      );
      i += 7;
      continue;
    }

    const cardContent = (content as Record<string, unknown>)[id];
    const props =
      cardContent !== undefined ? { content: cardContent } : {};
    items.push(<Component key={id} {...props} />);
    i += 1;
  }

  const record = content as Record<string, unknown>;
  const welcomeContent = record.welcome as LandingContent["welcome"];
  const newsContent = record.news as LandingContent["news"];
  const announcementsContent =
    (record.announcements as LandingContent["announcements"] | undefined) ??
    { body: "" };
  const shopContent = (record.shop as LandingContent["shop"] | undefined) ?? {
    items: [],
  };
  const nextPracticesContent = record["next-practices"] as
    | LandingContent["next-practices"]
    | undefined;
  const planUrl = nextPracticesContent?.planUrl ?? "";
  const driftShopContent =
    (record["drift-shop"] as LandingContent["drift-shop"] | undefined) ?? {
      body: "",
    };
  const officeContent = record.office as LandingContent["office"];

  if (
    expandedWelcome ||
    expandedNews ||
    expandedAnnouncements ||
    expandedShop ||
    expandedDriftShop
  ) {
    const handleClose = () => {
      setExpandedWelcome(false);
      setExpandedNews(false);
      setExpandedAnnouncements(false);
      setExpandedShop(false);
      setExpandedDriftShop(false);
    };

    return (
      <AdminProvider teamId={teamId}>
        <div className="relative z-10 flex flex-col gap-6 sm:gap-8">
          <div ref={expandedContentRef} className="flex justify-center">
            <div className="w-full max-w-5xl">
              <div className="flex items-center justify-between gap-4 mb-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-700"
                  aria-label="Palaa etusivulle"
                >
                  <span aria-hidden>←</span>
                  <span>Etusivu</span>
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-full border border-slate-300 px-3 py-1 text-[11px] text-slate-600 hover:bg-slate-50 bg-white/70"
                >
                  Sulje
                </button>
              </div>
              {expandedWelcome ? (
                <Welcome content={welcomeContent} />
              ) : expandedNews ? (
                <News content={newsContent} />
              ) : expandedAnnouncements ? (
                <Announcements content={announcementsContent} />
              ) : expandedShop ? (
                <ShopExpanded content={shopContent} />
              ) : (
                <DriftShopExpanded content={driftShopContent} />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch pt-2 sm:pt-4">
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
      </AdminProvider>
    );
  }

  return (
    <AdminProvider teamId={teamId}>
      <main className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4">
        {items}
      </main>
    </AdminProvider>
  );
}
