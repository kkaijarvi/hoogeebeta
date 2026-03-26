import { useEffect, useState } from "react";
import type { LandingContent } from "@/lib/content";
import { useAdmin } from "../admin/AdminContext";

type Props = { content: LandingContent["partners"] };

function logosToText(items: { src: string; alt: string }[]): string {
  return items.map((i) => `${i.src} | ${i.alt}`.trim()).join("\n");
}

function textToLogos(text: string): { src: string; alt: string }[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [src, alt] = line.split("|").map((p) => p.trim());
      return { src, alt: alt || src };
    });
}

export default function Partners({ content }: Props) {
  const { isAuthenticated, teamId, password } = useAdmin();
  const [body, setBody] = useState(content.body);
  const [logosText, setLogosText] = useState(logosToText(content.items));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setBody(content.body);
    setLogosText(logosToText(content.items));
    setJustSaved(false);
  }, [content.body, content.items]);

  const handleSave = async () => {
    if (!isAuthenticated || !password) return;
    setSaveError(null);
    try {
      setSaving(true);
      const items = textToLogos(logosText);
      const t = teamId ?? null;

      const [bodyRes, itemsRes] = await Promise.all([
        fetch("/api/content/partners.body", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            value: body,
            teamId: t,
            password,
          }),
        }),
        fetch("/api/content/partners.items", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            value: JSON.stringify(items),
            teamId: t,
            password,
          }),
        }),
      ]);

      if (bodyRes.ok && itemsRes.ok) {
        setJustSaved(true);
      } else {
        const bodyData = await bodyRes.json().catch(() => ({}));
        const itemsData = await itemsRes.json().catch(() => ({}));
        const message =
          bodyData?.details ??
          bodyData?.error ??
          itemsData?.details ??
          itemsData?.error ??
          "Tallennus epäonnistui.";
        setSaveError(message);
        setJustSaved(false);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      id="partners"
      className="bg-white rounded-card shadow-card p-4 flex flex-col gap-3 col-span-1 sm:col-span-1 lg:col-span-4"
    >
      <h2 className="mb-2 text-xs font-semibold tracking-wide text-slate-500">
        YHTEISTYÖSSÄ
      </h2>
      <div className="flex items-center justify-center">
        <div className="grid grid-cols-2 gap-2 w-full">
          {content.items.map((logo) => (
            <img
              key={logo.alt}
              src={logo.src}
              alt={logo.alt}
              className="h-8 w-full rounded-lg object-contain bg-slate-50 px-2 py-1"
            />
          ))}
        </div>
      </div>
      {isAuthenticated ? (
        <>
          <div className="text-xs text-slate-600">
            <textarea
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                setJustSaved(false);
              }}
              rows={2}
              className="w-full rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 bg-white/70 leading-relaxed resize-none"
              placeholder="Kiitosteksti yhteistyökumppaneille"
            />
          </div>
          <div className="text-[11px] text-slate-500">
            <p className="mb-1 font-semibold">Logot (yksi per rivi, muoto: src | alt)</p>
            <textarea
              value={logosText}
              onChange={(e) => {
                setLogosText(e.target.value);
                setJustSaved(false);
              }}
              rows={4}
              className="w-full rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 bg-white/70 leading-relaxed resize-none font-mono"
              placeholder="/logo1.png | Yritys 1"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleSave}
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
        </>
      ) : (
        <p className="mt-auto text-[11px] text-slate-500">{content.body}</p>
      )}
    </section>
  );
}
