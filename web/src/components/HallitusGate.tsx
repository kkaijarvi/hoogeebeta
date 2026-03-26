"use client";

import { useCallback, useEffect, useState } from "react";
import type { LandingContent } from "@/lib/content";
import TeamRoot from "./TeamRoot";

const STORAGE_KEY = "hallitus_unlocked";

type Props = {
  teamId: string;
  content: LandingContent;
};

export default function HallitusGate({ teamId, content }: Props) {
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = typeof window !== "undefined" ? sessionStorage.getItem(STORAGE_KEY) : null;
    if (stored === "1") setUnlocked(true);
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      if (!password.trim()) {
        setError("Syötä salasana.");
        return;
      }
      setLoading(true);
      try {
        const res = await fetch("/api/auth/hallitus", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password: password.trim() }),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          setError(data.error ?? "Väärä salasana.");
          return;
        }
        if (typeof sessionStorage !== "undefined") {
          sessionStorage.setItem(STORAGE_KEY, "1");
        }
        setUnlocked(true);
      } catch {
        setError("Yhteysvirhe. Yritä uudelleen.");
      } finally {
        setLoading(false);
      }
    },
    [password]
  );

  if (unlocked) {
    return <TeamRoot teamId={teamId} content={content} />;
  }

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-card shadow-card bg-white p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-slate-800 mb-1">Hallitus</h2>
        <p className="text-sm text-slate-600 mb-6">
          Syötä salasana sivun avaamiseksi.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="text-xs font-medium text-slate-600">
            Salasana
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(null);
            }}
            autoComplete="current-password"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-hoogeeBlue/50"
            placeholder="Salasana"
            disabled={loading}
          />
          {error && (
            <p className="text-xs text-red-600">{error}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-hoogeeBlue text-white text-sm font-semibold py-2.5 hover:bg-hoogeeBlue/90 disabled:opacity-50"
          >
            {loading ? "Tarkistetaan…" : "Avaa sivu"}
          </button>
        </form>
      </div>
    </div>
  );
}
