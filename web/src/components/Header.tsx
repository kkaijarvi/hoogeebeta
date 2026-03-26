"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  TEAMS,
  CLUB_CARD_IDS,
  TEAM_CARD_IDS,
  getCardMenuItemsForIds,
} from "@/lib/constants";

type SearchResult = {
  pagePath: string;
  pageLabel: string;
  sectionId: string;
  sectionLabel: string;
  snippet: string;
};

function getTeamIdFromPath(pathname: string): string {
  const match = pathname.match(/^\/joukkueet\/([^/]+)/);
  return match ? match[1] : "";
}

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const currentTeamId = getTeamIdFromPath(pathname);
  const isTeamPage = currentTeamId !== "";
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleTeamChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const value = e.target.value;
      if (value === "") {
        router.push("/");
      } else {
        router.push(`/joukkueet/${value}`);
      }
    },
    [router]
  );

  const handleCardMenuClick = useCallback((cardId: string, label: string) => {
    setMenuOpen(false);
    if (cardId === "") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(cardId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("ring", "ring-pink-400", "ring-offset-2");
      setTimeout(() => {
        el.classList.remove("ring", "ring-pink-400", "ring-offset-2");
      }, 800);
    }
  }, []);

  // Haku: debounce ja API-kutsu
  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    searchDebounceRef.current = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = (await res.json()) as { results: SearchResult[] };
        setSearchResults(data.results ?? []);
      } catch {
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    }, 280);
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [searchQuery]);

  const openSearch = useCallback(() => {
    setMenuOpen(false);
    setSearchOpen(true);
    setSearchQuery("");
    setSearchResults([]);
    setTimeout(() => searchInputRef.current?.focus(), 50);
  }, []);

  const handleSearchResultClick = useCallback(
    (r: SearchResult) => {
      setSearchOpen(false);
      setSearchResults([]);
      setSearchQuery("");
      router.push(r.pagePath);
      setTimeout(() => {
        const el = document.getElementById(r.sectionId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.add("ring", "ring-pink-400", "ring-offset-2");
          setTimeout(() => {
            el.classList.remove("ring", "ring-pink-400", "ring-offset-2");
          }, 800);
        }
      }, 400);
    },
    [router]
  );

  const cardIdsForPage = isTeamPage ? TEAM_CARD_IDS : CLUB_CARD_IDS;
  const cardMenuItems = getCardMenuItemsForIds(cardIdsForPage);

  const showBackToFront =
    pathname !== "/" &&
    pathname !== "/admin" &&
    !pathname.startsWith("/kategoriat");

  return (
    <header className="w-full mt-10">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 h-10 sm:h-11 flex items-center justify-between gap-4 text-[11px]">
        <div className="flex items-center gap-3">
          {showBackToFront && (
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-700 font-medium"
              aria-label="Palaa etusivulle"
            >
              <span aria-hidden>←</span>
              <span>Etusivu</span>
            </Link>
          )}
          <a href="/" className="flex items-center">
            <img
              src="/hoogee-logo.png"
              alt="Hoogee-logo"
              className="h-7 w-auto object-contain"
            />
          </a>
          <label className="relative">
            <span className="sr-only">Joukkueet</span>
            <select
              value={currentTeamId}
              onChange={handleTeamChange}
              className="appearance-none rounded-[0.25rem] border border-slate-200 bg-transparent px-3 py-1 pr-7 text-[11px] hover:bg-slate-50 transition cursor-pointer"
            >
              <option value="">JOUKKUEET</option>
              {TEAMS.map((team) => (
                <option key={team} value={team}>
                  {team}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-[10px] text-slate-400">
              ▼
            </span>
          </label>
        </div>
        <div className="flex items-center gap-2 relative" ref={searchRef}>
          <button
            type="button"
            onClick={openSearch}
            className={`w-7 h-7 flex items-center justify-center rounded-full hover:bg-slate-100 ${searchOpen ? "bg-slate-100" : ""}`}
            aria-label="Haku"
            aria-expanded={searchOpen}
          >
            <img src="/etsi.png" alt="" className="w-4 h-4" />
          </button>
          {searchOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                aria-hidden
                onClick={() => {
                  setSearchOpen(false);
                  setSearchResults([]);
                  setSearchQuery("");
                }}
              />
              <div className="absolute right-0 top-full mt-2 z-20 w-[min(90vw,360px)] rounded-[0.25rem] bg-white shadow-card border border-slate-200 overflow-hidden">
                <div className="p-2 border-b border-slate-100">
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Etsi sivuilta…"
                    className="w-full rounded border border-slate-200 px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-hoogeeBlue/30 focus:border-hoogeeBlue"
                    autoComplete="off"
                  />
                </div>
                <div className="max-h-[60vh] overflow-y-auto">
                  {searchLoading && (
                    <div className="px-3 py-4 text-center text-[11px] text-slate-500">
                      Etsitään…
                    </div>
                  )}
                  {!searchLoading && searchQuery.trim().length >= 2 && searchResults.length === 0 && (
                    <div className="px-3 py-4 text-center text-[11px] text-slate-500">
                      Ei tuloksia
                    </div>
                  )}
                  {!searchLoading &&
                    searchResults.map((r, i) => (
                      <button
                        key={`${r.pagePath}-${r.sectionId}-${i}`}
                        type="button"
                        className="block w-full text-left px-3 py-2.5 hover:bg-slate-50 border-b border-slate-50 last:border-0 text-[11px]"
                        onClick={() => handleSearchResultClick(r)}
                      >
                        <span className="font-medium text-slate-700">
                          {r.sectionLabel}
                        </span>
                        <span className="text-slate-400 mx-1">·</span>
                        <span className="text-slate-500">{r.pageLabel}</span>
                        <p className="mt-0.5 text-slate-500 truncate">
                          {r.snippet}
                        </p>
                      </button>
                    ))}
                </div>
              </div>
            </>
          )}
          <button
            type="button"
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-slate-100"
            aria-label="Ostoskori"
          >
            <img src="/ostoskarry.png" alt="" className="w-4 h-4" />
          </button>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 rounded-[0.25rem] border border-slate-200 bg-transparent px-3 py-1.5 hover:bg-slate-50 transition cursor-pointer text-xs font-medium text-slate-700"
            >
              <span className="sr-only">Valikko</span>
              <span aria-hidden>☰</span>
              <span aria-hidden>VALIKKO</span>
            </button>
            <div
              className={`absolute right-0 mt-1 w-44 rounded-[0.25rem] bg-white/95 shadow-card border border-slate-200 py-1 text-[11px] z-20 max-h-[70vh] overflow-y-auto ${
                menuOpen ? "" : "hidden"
              }`}
            >
              {cardMenuItems.map((item) => (
                <button
                  key={item.id || "etusivu"}
                  type="button"
                  className="block w-full text-left px-3 py-1.5 hover:bg-slate-50"
                  onClick={() => handleCardMenuClick(item.id, item.label)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* Click outside to close menu */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-10"
          aria-hidden
          onClick={() => setMenuOpen(false)}
        />
      )}
    </header>
  );
}
