"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { LandingContent } from "@/lib/content";
import { useAdmin } from "../admin/AdminContext";
import { useCart } from "./CartContext";

const DEFAULT_SIZES = ["S", "M", "L", "XL"];

function parseSizesString(s: string): string[] {
  return s
    .split(/[,;]+/)
    .map((x) => x.trim())
    .filter(Boolean);
}

function sizesToStr(arr: string[]): string {
  return arr.length ? arr.join(", ") : DEFAULT_SIZES.join(", ");
}

type ShopItem = LandingContent["shop"]["items"][number];

type Props = { content: LandingContent["shop"] };

export default function ShopExpanded({ content }: Props) {
  const router = useRouter();
  const { addToCart } = useCart();
  const { isAuthenticated, teamId, password } = useAdmin();
  const [selectedSizes, setSelectedSizes] = useState<Record<number, string>>({});
  const [selectedColors, setSelectedColors] = useState<Record<number, string>>({});
  const [items, setItems] = useState<ShopItem[]>(content.items);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setItems(content.items);
    setJustSaved(false);
  }, [content.items]);

  const getSizesForItem = (item: ShopItem): string[] => {
    if (item.sizes && item.sizes.length > 0) return item.sizes;
    return DEFAULT_SIZES;
  };

  const hasColors = (item: ShopItem): item is ShopItem & { colors: { name: string; image: string }[] } =>
    Boolean(item.colors && item.colors.length > 0);

  const handleSizeChange = (index: number, size: string) => {
    setSelectedSizes((prev) => ({ ...prev, [index]: size }));
  };

  const handleColorChange = (index: number, colorName: string) => {
    setSelectedColors((prev) => ({ ...prev, [index]: colorName }));
  };

  const handleAddToCart = (item: ShopItem, index: number) => {
    if (hasColors(item)) {
      const colorName = selectedColors[index] ?? item.colors[0].name;
      const colorOption = item.colors.find((c) => c.name === colorName);
      const image = colorOption?.image ?? item.image;
      addToCart(item.label, image, colorName);
    } else {
      const sizes = getSizesForItem(item);
      const size = selectedSizes[index] ?? sizes[0];
      addToCart(item.label, item.image, size);
    }
  };

  const updateItem = (index: number, patch: Partial<ShopItem>) => {
    setItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], ...patch };
      return next;
    });
    setJustSaved(false);
  };

  const handleSave = async () => {
    if (!isAuthenticated || !password) return;
    setSaveError(null);
    try {
      setSaving(true);
      const res = await fetch("/api/content/shop.items", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          value: JSON.stringify(items),
          teamId: teamId ?? null,
          password,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setSaveError(data?.details ?? data?.error ?? "Tallennus epäonnistui.");
        setJustSaved(false);
        return;
      }
      setJustSaved(true);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      id="shop-expanded"
      className="bg-white rounded-card shadow-card p-4 sm:p-6"
    >
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="text-sm font-semibold tracking-wide text-slate-500">
          SHOP
        </h2>
        {isAuthenticated && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className={
                "rounded-full text-[11px] font-semibold px-3 py-1.5 disabled:opacity-50 " +
                (justSaved
                  ? "bg-emerald-500 text-white"
                  : "bg-hoogeeBlue text-white")
              }
            >
              {saving ? "Tallennetaan..." : justSaved ? "Tallennettu" : "Tallenna kaikki"}
            </button>
            {saveError && (
              <span className="text-[11px] text-red-600">{saveError}</span>
            )}
          </div>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {items.map((item, index) => {
          const isColorItem = hasColors(item);
          const sizes = getSizesForItem(item);
          const currentSize = selectedSizes[index] ?? sizes[0];
          const currentColorName = isColorItem
            ? (selectedColors[index] ?? item.colors[0].name)
            : "";
          const displayImage = isColorItem
            ? (item.colors.find((c) => c.name === currentColorName)?.image ?? item.image)
            : item.image;
          const isPalloItem = isColorItem;
          return (
            <article
              key={index}
              className="flex flex-col rounded-card border border-slate-200 bg-slate-50/50 overflow-hidden"
            >
              {/* Kuva ylhäällä – sama koko kuvanvaraaja; pallotuotteilla kuva 50 % */}
              <div className="flex-shrink-0 p-3 sm:p-4 pb-0 flex items-center justify-center">
                <div className="w-64 h-64 rounded-xl bg-slate-200 flex items-center justify-center">
                  <img
                    src={displayImage}
                    alt=""
                    className={
                      isPalloItem
                        ? "w-[60%] h-[60%] rounded-xl object-contain"
                        : "w-64 h-64 rounded-xl object-cover"
                    }
                  />
                </div>
              </div>
              {/* Otsikko (2 riviä) + Tuoteseloste (3 riviä) */}
              <div className="flex-1 min-h-0 p-3 sm:p-4 pt-3 flex flex-col gap-2">
                {isAuthenticated ? (
                  <>
                    <label className="text-[10px] text-slate-500 font-medium">
                      Otsikko (2 riviä)
                    </label>
                    <textarea
                      value={item.label}
                      onChange={(e) =>
                        updateItem(index, { label: e.target.value })
                      }
                      rows={2}
                      className="w-full rounded border border-slate-200 px-2 py-1 text-xs text-slate-700 bg-white resize-none leading-relaxed"
                      placeholder="Tuotteen nimi ja hinta"
                    />
                    <label className="text-[10px] text-slate-500 font-medium mt-1">
                      Tuoteseloste (3 riviä)
                    </label>
                    <textarea
                      value={item.description ?? ""}
                      onChange={(e) =>
                        updateItem(index, { description: e.target.value })
                      }
                      rows={3}
                      className="w-full rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 bg-white resize-none leading-relaxed"
                      placeholder="Kuvaus tuotteesta"
                    />
                    {!isColorItem && (
                      <>
                        <label className="text-[10px] text-slate-500 font-medium mt-1">
                          Kokovalinnat (pilkuilla erotettu, esim. S, M, L tai 36, 38, 40)
                        </label>
                        <input
                          type="text"
                          value={sizesToStr(item.sizes ?? [])}
                          onChange={(e) =>
                            updateItem(index, {
                              sizes: parseSizesString(e.target.value),
                            })
                          }
                          className="w-full rounded border border-slate-200 px-2 py-1 text-[11px] text-slate-700 bg-white"
                          placeholder="S, M, L, XL"
                        />
                      </>
                    )}
                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={saving}
                      className={
                        "mt-2 w-full rounded-full text-[11px] font-semibold py-2 disabled:opacity-50 " +
                        (justSaved
                          ? "bg-emerald-500 text-white"
                          : "bg-slate-600 text-white hover:bg-slate-700")
                      }
                    >
                      {saving ? "Tallennetaan..." : "Tallenna"}
                    </button>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-medium text-slate-800 leading-relaxed line-clamp-2 min-h-[2.5rem]">
                      {item.label}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 min-h-[3.75rem]">
                      {item.description || "\u00a0"}
                    </p>
                  </>
                )}
              </div>
              {/* Koko / Väri + Lisää koriin */}
              <div className="flex items-center gap-2 p-3 sm:p-4 pt-0 border-t border-slate-100 flex-shrink-0">
                {isColorItem ? (
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-600">
                    <span>Väri:</span>
                    <select
                      value={currentColorName}
                      onChange={(e) =>
                        handleColorChange(index, e.target.value)
                      }
                      className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-700"
                    >
                      {item.colors.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-600">
                    <span>Koko:</span>
                    <select
                      value={currentSize}
                      onChange={(e) =>
                        handleSizeChange(index, e.target.value)
                      }
                      className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-700"
                    >
                      {sizes.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <button
                  type="button"
                  onClick={() => handleAddToCart(item, index)}
                  className="ml-auto rounded-full bg-hoogeeBlue text-white text-[11px] font-semibold px-3 py-1.5 hover:bg-hoogeeBlue/90"
                >
                  Lisää koriin
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
