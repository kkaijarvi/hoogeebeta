"use client";

import { useState } from "react";
import type { LandingContent } from "@/lib/content";
import { useAdmin } from "@/components/admin/AdminContext";

function digitsOnly(s: string): string {
  return s.replace(/\D/g, "");
}

/** WhatsApp wa.me -numero (esim. 358401234567). */
function whatsappPhoneParam(phone: string): string | null {
  let d = digitsOnly(phone);
  if (d.startsWith("0")) d = `358${d.slice(1)}`;
  if (d.length < 9) return null;
  return d;
}

function buildWhatsappHref(phone: string, tuote: string): string | null {
  const param = whatsappPhoneParam(phone);
  if (!param) return null;
  const msg = tuote.trim()
    ? `Hei! Kiinnostuin ilmoituksesta: ${tuote.trim()}`
    : "Hei! Kiinnostuin Hoogeen Drift Shop -ilmoituksesta.";
  return `https://wa.me/${param}?text=${encodeURIComponent(msg)}`;
}

function WhatsappIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function isAllowedImageFile(file: File): boolean {
  const t = file.type.toLowerCase();
  if (t === "image/jpeg" || t === "image/png") return true;
  const n = file.name.toLowerCase();
  return /\.(jpe?g|png)$/i.test(n);
}

const CATEGORIES = [
  "paidat",
  "pitkähihaiset",
  "shortsit",
  "housut",
  "kengät",
  "pallot",
  "asusteet",
  "varusteet",
] as const;

const KUNTO_OPTIONS = [
  "uusi",
  "hyvä",
  "kohtalainen",
  "elämää nähnyt",
] as const;

function capitalizeFirstFi(s: string): string {
  if (!s) return s;
  return s.charAt(0).toLocaleUpperCase("fi-FI") + s.slice(1);
}

/** Ilmoitus näytetään julkisesti, jos siinä on vähintään yksi täytetty kenttä (tai kuva). */
function listingHasPublicContent(item: ListingItem): boolean {
  const t = (s: string) => s.trim().length > 0;
  return (
    t(item.kuvaUrl) ||
    t(item.tuote) ||
    t(item.numero) ||
    t(item.kunto) ||
    t(item.myyja) ||
    t(item.puhelinnumero) ||
    t(item.hinta)
  );
}

/** Sama ulkomitta kuin tuotekortin hintaneliö */
const DRIFT_SMALL_SQUARE = "size-[calc(4.75rem*2/3)]";

/** Alasvetolaatikon nuoli (appearance-none jälkeen), slate-500 */
const SELECT_DROPDOWN_CHEVRON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E";

type ListingItem = {
  kuvaUrl: string;
  tuote: string;
  numero: string;
  kunto: string;
  myyja: string;
  puhelinnumero: string;
  hinta: string;
};

const emptyListing = (): ListingItem => ({
  kuvaUrl: "",
  tuote: "",
  numero: "",
  kunto: "",
  myyja: "",
  puhelinnumero: "",
  hinta: "",
});

type Props = { content: LandingContent["drift-shop"] };

export default function DriftShopExpanded({ content }: Props) {
  const { isAuthenticated } = useAdmin();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [listings, setListings] = useState<Record<string, ListingItem[]>>({});
  const [imageDropKey, setImageDropKey] = useState<string | null>(null);

  const getListingsForCategory = (category: string): ListingItem[] => {
    const raw = listings[category];
    if (!raw) {
      return Array.from({ length: 16 }, emptyListing);
    }
    const padded = [...raw];
    while (padded.length < 16) padded.push(emptyListing());
    return padded.slice(0, 16).map((item) => ({ ...emptyListing(), ...item }));
  };

  const updateListing = (
    category: string,
    index: number,
    field: keyof ListingItem,
    value: string
  ) => {
    setListings((prev) => {
      const raw = prev[category];
      const padded = raw
        ? [...raw]
        : Array.from({ length: 16 }, emptyListing);
      while (padded.length < 16) padded.push(emptyListing());
      const items = padded
        .slice(0, 16)
        .map((item) => ({ ...emptyListing(), ...item }));
      const next = [...items];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, [category]: next };
    });
  };

  const applyListingImage = (
    category: string,
    index: number,
    file: File | undefined
  ) => {
    if (!file || !isAllowedImageFile(file)) return;
    const reader = new FileReader();
    reader.onload = () => {
      const data = reader.result;
      if (typeof data === "string") {
        updateListing(category, index, "kuvaUrl", data);
      }
    };
    reader.readAsDataURL(file);
  };

  const currentListings = selectedCategory
    ? getListingsForCategory(selectedCategory)
    : [];

  const listingsToRender =
    selectedCategory == null
      ? []
      : isAuthenticated
        ? currentListings.map((item, index) => ({ item, index }))
        : currentListings
            .map((item, index) => ({ item, index }))
            .filter(({ item }) => listingHasPublicContent(item));

  return (
    <section
      id="drift-shop-expanded"
      className="bg-white rounded-card shadow-card p-4 sm:p-6"
    >
      <h2 className="mb-2 text-sm font-semibold tracking-wide text-slate-500">
        DRIFT SHOP
      </h2>
      {content.body && (
        <p className="mb-4 text-xs text-slate-600 whitespace-pre-line">
          {content.body}
        </p>
      )}

      {!selectedCategory ? (
        <>
          <p className="mb-3 text-[11px] text-slate-500">
            Valitse kategoria
          </p>
          <div className="grid grid-cols-4 gap-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className="flex flex-col rounded-card border border-slate-200 bg-slate-50 overflow-hidden hover:bg-slate-100 transition"
              >
                <div className="aspect-square w-full bg-slate-200 flex-shrink-0 overflow-hidden">
                  <img
                    src={`/${cat}.png`}
                    alt=""
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
                <span className="p-2 text-xs font-medium text-slate-700 text-center capitalize">
                  {cat}
                </span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-3 mb-4">
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className="rounded-full border border-slate-300 px-3 py-1 text-[11px] text-slate-600 hover:bg-slate-50"
            >
              ← Takaisin
            </button>
            <span className="text-xs font-medium text-slate-600">
              {selectedCategory}
            </span>
          </div>
          {!isAuthenticated && listingsToRender.length === 0 ? (
            <p className="text-xs text-slate-500">
              Ei ilmoituksia tässä kategoriassa.
            </p>
          ) : null}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {listingsToRender.map(({ item, index }) => (
              <article
                key={`${selectedCategory}-${index}`}
                className="flex flex-col rounded-card border border-slate-200 bg-slate-50/50 overflow-hidden"
              >
                <div
                  className={`aspect-square w-full rounded-t-lg flex-shrink-0 relative overflow-hidden bg-slate-200 ${
                    imageDropKey === `${selectedCategory}-${index}`
                      ? "ring-2 ring-inset ring-hoogeeBlue"
                      : ""
                  }`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    e.dataTransfer.dropEffect = "copy";
                    setImageDropKey(`${selectedCategory}-${index}`);
                  }}
                  onDragLeave={(e) => {
                    const el = e.currentTarget;
                    const rel = e.relatedTarget;
                    if (!rel || !el.contains(rel as Node)) {
                      setImageDropKey(null);
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setImageDropKey(null);
                    const file = e.dataTransfer.files?.[0];
                    applyListingImage(selectedCategory, index, file);
                  }}
                >
                  <div className="pointer-events-none absolute inset-0 z-0">
                    {item.kuvaUrl ? (
                      <img
                        src={item.kuvaUrl}
                        alt={item.tuote ? item.tuote : "Tuotekuva"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center px-2">
                        <p className="text-center text-[11px] leading-snug text-slate-400">
                          Lisää kuva.
                          <br />
                          JPEG tai PNG.
                        </p>
                      </div>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                    id={`drift-listing-img-${selectedCategory}-${index}`}
                    className="absolute inset-0 z-[1] h-full w-full cursor-pointer opacity-0 file:cursor-pointer"
                    aria-label="Lisää tuotekuva: vedä JPEG tai PNG tähän tai valitse tiedosto"
                    onChange={(e) => {
                      applyListingImage(
                        selectedCategory,
                        index,
                        e.target.files?.[0]
                      );
                      e.target.value = "";
                    }}
                  />
                  <div className="pointer-events-none absolute bottom-1.5 right-1.5 z-20 box-border flex size-[calc(4.75rem*2/3)] items-center justify-center bg-slate-600/50 p-1.5 text-[20px] text-white shadow-sm border border-white/30 rounded-sm">
                    <div className="pointer-events-auto flex min-w-0 w-full items-center justify-center gap-0">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={item.hinta}
                        style={{
                          width: `${Math.max(item.hinta.length, 1)}ch`,
                          maxWidth: "calc(100% - 0.65em)",
                        }}
                        onChange={(e) => {
                          const next = e.target.value.replace(
                            /[^\d.,]/g,
                            ""
                          );
                          updateListing(
                            selectedCategory,
                            index,
                            "hinta",
                            next
                          );
                        }}
                        className="min-w-0 shrink bg-transparent border-0 p-0 text-right text-[20px] font-semibold tabular-nums !text-white caret-white outline-none focus:ring-0 placeholder:text-white/50"
                        placeholder=""
                        aria-label="Hinta (numero)"
                      />
                      <span
                        className="shrink-0 text-[20px] font-semibold leading-none !text-white"
                        aria-hidden
                      >
                        €
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-2 flex flex-col gap-1.5">
                  <div className="flex min-w-0 gap-2">
                    <div className="min-w-0 flex-[3]">
                      <label className="text-[10px] text-slate-500">
                        Tuote
                      </label>
                      <input
                        type="text"
                        value={item.tuote}
                        onChange={(e) =>
                          updateListing(
                            selectedCategory,
                            index,
                            "tuote",
                            e.target.value
                          )
                        }
                        className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-[11px] bg-white"
                        placeholder="Tuote"
                      />
                    </div>
                    <div className="min-w-0 flex-1 basis-0">
                      <label className="text-[10px] text-slate-500">
                        Numero
                      </label>
                      <input
                        type="text"
                        value={item.numero}
                        onChange={(e) =>
                          updateListing(
                            selectedCategory,
                            index,
                            "numero",
                            e.target.value
                          )
                        }
                        className="mt-0.5 w-full rounded border border-slate-200 px-2 py-1 text-[11px] bg-white"
                        placeholder="Nro"
                      />
                    </div>
                  </div>
                  <label className="text-[10px] text-slate-500">
                    Kunto
                  </label>
                  <select
                    value={item.kunto}
                    onChange={(e) =>
                      updateListing(
                        selectedCategory,
                        index,
                        "kunto",
                        e.target.value
                      )
                    }
                    className="w-full appearance-none rounded border border-slate-200 bg-white py-1 pl-2 pr-7 text-left text-[11px] bg-[length:0.65rem] bg-[position:right_0.35rem_center] bg-no-repeat"
                    style={{
                      backgroundImage: `url("${SELECT_DROPDOWN_CHEVRON}")`,
                    }}
                  >
                    <option value="">Valitse kunto</option>
                    {KUNTO_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {capitalizeFirstFi(opt)}
                      </option>
                    ))}
                  </select>
                  <label className="text-[10px] text-slate-500">
                    Myyjä
                  </label>
                  <input
                    type="text"
                    value={item.myyja}
                    onChange={(e) =>
                      updateListing(
                        selectedCategory,
                        index,
                        "myyja",
                        e.target.value
                      )
                    }
                    className="w-full rounded border border-slate-200 px-2 py-1 text-[11px] bg-white"
                    placeholder="Myyjä"
                  />
                  <div className="flex min-h-0 items-center gap-2">
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <label className="text-[10px] leading-none text-slate-500">
                        Ota yhteyttä
                      </label>
                      {isAuthenticated ? (
                        <input
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          value={item.puhelinnumero}
                          onChange={(e) =>
                            updateListing(
                              selectedCategory,
                              index,
                              "puhelinnumero",
                              e.target.value
                            )
                          }
                          className="w-full rounded border border-slate-200 px-2 py-1 text-[11px] bg-white"
                          placeholder="Puhelinnumero"
                        />
                      ) : null}
                    </div>
                    {(() => {
                      const wa = buildWhatsappHref(
                        item.puhelinnumero,
                        item.tuote
                      );
                      const boxBase = `flex ${DRIFT_SMALL_SQUARE} shrink-0 items-center justify-center rounded shadow-sm`;
                      const body = (
                        <WhatsappIcon className="h-[50%] w-[50%] text-white" />
                      );
                      if (wa) {
                        return (
                          <a
                            href={wa}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${boxBase} cursor-pointer bg-[#25D366] transition hover:bg-[#20bd5a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]`}
                            aria-label="Avaa WhatsApp ja lähetä viesti myyjälle"
                          >
                            {body}
                          </a>
                        );
                      }
                      return (
                        <span
                          className={`${boxBase} cursor-default bg-slate-300/90`}
                          role="img"
                          aria-label="WhatsApp ei käytettävissä ilman puhelinnumeroa"
                          title="Puhelinnumero puuttuu"
                        >
                          {body}
                        </span>
                      );
                    })()}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
