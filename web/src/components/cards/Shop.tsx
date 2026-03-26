"use client";

import { useEffect, useState } from "react";
import type { LandingContent } from "@/lib/content";
import { useAdmin } from "../admin/AdminContext";

type Props = { content: LandingContent["shop"] };

function itemsToText(items: { label: string; image: string }[]): string {
  return items.map((i) => `${i.label} | ${i.image}`.trim()).join("\n");
}

function textToItems(text: string): { label: string; image: string }[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, image] = line.split("|").map((p) => p.trim());
      return {
        label,
        image: image || "/kaulahuivi.png",
      };
    });
}

/** Yhdistää pienen kortin rivimuodon olemassa oleviin kenttiin (description, sizes). */
function mergeItems(
  fromText: { label: string; image: string }[],
  existing: { label: string; image: string; description?: string; sizes?: string[] }[]
): { label: string; image: string; description?: string; sizes?: string[] }[] {
  return fromText.map((item, i) => ({
    ...item,
    description: existing[i]?.description,
    sizes: existing[i]?.sizes?.length ? existing[i].sizes : undefined,
  }));
}

export default function Shop({ content }: Props) {
  const { isAuthenticated, teamId, password } = useAdmin();
  const [currentImage, setCurrentImage] = useState(
    content.items[0]?.image ?? "/kaulahuivi.png"
  );
  const [text, setText] = useState(itemsToText(content.items));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setText(itemsToText(content.items));
    if (content.items[0]?.image) {
      setCurrentImage(content.items[0].image);
    }
    setJustSaved(false);
  }, [content.items]);

  return (
    <section
      id="shop"
      className="bg-white rounded-card shadow-card p-4 flex flex-col gap-3 col-span-1 sm:col-span-1 lg:col-span-4 min-h-[220px] h-full overflow-visible"
    >
      <h2 className="mb-2 text-xs font-semibold tracking-wide text-slate-500">
        SHOP
      </h2>
      <div className="flex items-start justify-between gap-3">
        <ul className="text-xs text-slate-600 list-disc pl-4 space-y-1">
          {content.items.map((item) => (
            <li
              key={item.label}
              onMouseOver={() => setCurrentImage(item.image)}
              className="cursor-pointer"
            >
              {item.label}
            </li>
          ))}
        </ul>
        <div className="w-32 h-32 rounded-2xl bg-slate-100 flex items-center justify-center flex-shrink-0">
          <img
            src={currentImage}
            alt="Tuote"
            className={
              currentImage.includes("rantapallo")
                ? "w-[60%] h-[60%] rounded-xl object-contain"
                : "w-32 h-32 rounded-2xl object-cover"
            }
          />
        </div>
      </div>
      {isAuthenticated && (
        <div className="mt-3 flex flex-col gap-2">
          <div className="text-[11px] text-slate-500">
            <p className="mb-1 font-semibold">Tuotteet (yksi per rivi)</p>
            <p>Muoto: Nimi ja hinta | kuva.png</p>
          </div>
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setJustSaved(false);
            }}
            rows={5}
            className="w-full rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 bg-white/70 leading-relaxed resize-none font-mono"
            placeholder={"Seurahuivi 18 € | /kaulahuivi.png"}
          />
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={async () => {
                if (!password) return;
                setSaveError(null);
                try {
                  setSaving(true);
                  const fromText = textToItems(text);
                  const items = mergeItems(fromText, content.items);
                  const t = teamId ?? null;
                  const res = await fetch("/api/content/shop.items", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      value: JSON.stringify(items),
                      teamId: t,
                      password,
                    }),
                  });
                  if (!res.ok) {
                    const data = await res.json().catch(() => ({}));
                    const message =
                      data?.details ?? data?.error ?? "Tallennus epäonnistui.";
                    setSaveError(message);
                    setJustSaved(false);
                    return;
                  }
                  setJustSaved(true);
                } finally {
                  setSaving(false);
                }
              }}
              disabled={saving}
              className={
                "rounded-full text-[11px] font-semibold px-3 py-1 disabled:opacity-50 " +
                (justSaved ? "bg-emerald-500 text-white" : "bg-hoogeeBlue text-white")
              }
            >
              {saving ? "Tallennetaan..." : justSaved ? "Tallennettu" : "Tallenna"}
            </button>
            {saveError && (
              <span className="text-[11px] text-red-600">{saveError}</span>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
