"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAdmin } from "../admin/AdminContext";

type Props = {
  /** Nykyinen harjoitussuunnitelma-URL (joukkuesivulla), muokattavissa ADMINissa */
  planUrl?: string;
};

export default function Admin({ planUrl: initialPlanUrl = "" }: Props) {
  const {
    isAuthenticated,
    teamId,
    password,
    expectedPassword,
    error,
    login,
    logout,
    clearError,
  } = useAdmin();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [planUrl, setPlanUrl] = useState(initialPlanUrl);
  const [savingPlan, setSavingPlan] = useState(false);
  const [planSaved, setPlanSaved] = useState(false);

  useEffect(() => {
    setPlanUrl(initialPlanUrl);
  }, [initialPlanUrl]);

  const handleSavePlanUrl = async () => {
    if (!isAuthenticated || !password || !teamId) return;
    setSavingPlan(true);
    setPlanSaved(false);
    try {
      const res = await fetch("/api/content/next-practices.planUrl", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          value: planUrl.trim(),
          teamId,
          password,
        }),
      });
      if (res.ok) {
        setPlanSaved(true);
        router.refresh();
      }
    } finally {
      setSavingPlan(false);
    }
  };

  const scopeLabel = teamId ? `JOUKKUE ${teamId}` : "SEURAN ADMIN";

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const ok = login(input);
    if (ok) {
      setOpen(false);
      setInput("");
    }
  };

  const handleOpen = () => {
    clearError();
    setOpen(true);
  };

  const handleClose = () => {
    clearError();
    setOpen(false);
    setInput("");
  };

  return (
    <section
      id="admin"
      className="relative rounded-card shadow-card p-4 flex flex-col justify-between col-span-1 sm:col-span-1 lg:col-span-3 h-full"
    >
      {!open && (
        <>
          <div className="flex flex-col gap-1 pr-8">
            <p className="mb-0 text-xs font-semibold tracking-wide text-slate-500">
              ADMIN
            </p>
            {isAuthenticated && (
              <p className="mb-0 text-[11px] font-semibold text-emerald-600">
                Muokkaustila aktiivinen.
              </p>
            )}
          </div>
          <div className="mt-3 flex items-center justify-between">
            {isAuthenticated && (
              <button
                type="button"
                onClick={logout}
                className="text-[11px] text-slate-500 hover:text-slate-700 underline underline-offset-2"
              >
                Kirjaudu ulos
              </button>
            )}
          </div>
          {isAuthenticated && teamId && (
            <div className="mt-3 pt-3 border-t border-slate-100">
              <label className="block text-[10px] font-medium text-slate-500 mb-1">
                Harjoitussuunnitelma (PDF tai kuva)
              </label>
              <p className="text-[10px] text-slate-500 mb-1.5">
                Sivuston tiedosto: laita PDF/kuva kansioon <strong>web/public/</strong> (esim.{" "}
                <span className="font-mono">public/harjoitukset/suunnitelma.pdf</span>). Polku
                vinoviivalla: <strong>/harjoitukset/suunnitelma.pdf</strong>. Ulkoinen linkki:{" "}
                <strong>https://...</strong>
              </p>
              <input
                type="text"
                value={planUrl}
                onChange={(e) => {
                  setPlanUrl(e.target.value);
                  setPlanSaved(false);
                }}
                placeholder="/harjoitukset/suunnitelma.pdf tai https://..."
                className="w-full rounded border border-slate-200 px-2 py-1 text-[11px] text-slate-700 mb-2"
              />
              <button
                type="button"
                onClick={handleSavePlanUrl}
                disabled={savingPlan}
                className={
                  "rounded-full text-[11px] font-semibold px-3 py-1 disabled:opacity-50 " +
                  (planSaved
                    ? "bg-emerald-500 text-white"
                    : "bg-hoogeeBlue text-white")
                }
              >
                {savingPlan ? "Tallennetaan..." : planSaved ? "Tallennettu" : "Tallenna linkki"}
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={handleOpen}
            className="absolute right-3 bottom-3 w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50"
            aria-label="Avaa admin-kirjautuminen"
          >
            <span aria-hidden className="inline-block w-3.5 h-3.5 rounded-full border border-current border-[1.5px]" />
          </button>
        </>
      )}

      {open && (
        <div className="absolute inset-0 bg-white/95 backdrop-blur-sm rounded-card border border-slate-200 flex items-center justify-center px-3">
          <form
            onSubmit={handleSubmit}
            className="w-full flex flex-col gap-2 text-[11px] text-slate-600"
          >
            <p className="font-semibold">
              Kirjaudu admin-tilaan ({scopeLabel})
            </p>
            <p>
              Salasana on tällä hetkellä{" "}
              <span className="font-mono font-semibold">
                {expectedPassword}
              </span>
              .
            </p>
            <div className="flex items-center gap-2">
              <input
                type="password"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 rounded-md border border-slate-300 px-2 py-1 text-[11px] focus:outline-none focus:ring-1 focus:ring-hoogeeLightBlue"
                placeholder="Syötä salasana"
                autoFocus
              />
              <button
                type="submit"
                className="rounded-md bg-hoogeeBlue text-white text-[11px] font-semibold px-3 py-1"
              >
                OK
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="text-[11px] text-slate-500 hover:text-slate-700"
              >
                Peruuta
              </button>
            </div>
            {error && (
              <p className="text-[11px] text-red-600 mt-1">{error}</p>
            )}
          </form>
        </div>
      )}
    </section>
  );
}
