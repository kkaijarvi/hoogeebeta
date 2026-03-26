import type { LandingContent } from "@/lib/content";
import { useLanguage } from "@/components/language/LanguageContext";

type Props = { content: LandingContent["attendance"] };

export default function Attendance({ content }: Props) {
  const { lang } = useLanguage();

  return (
    <section
      id="attendance"
      className="bg-white rounded-card shadow-card p-4 flex flex-col gap-3 col-span-1 sm:col-span-1 lg:col-span-3 h-full"
    >
      <h2 className="mb-2 text-xs font-semibold tracking-wide text-slate-500">
        {lang === "SV" ? "MÅNADENS NÄRVARO%" : "KUUKAUDEN OSALLISTUMIS%"}
      </h2>
      <div className="flex flex-col flex-1">
        <div className="flex flex-1 items-center">
          <p className="text-4xl font-semibold text-pink-400">
            {content.percent}%
          </p>
        </div>
        <p className="mt-auto text-[11px] text-slate-500">{content.label}</p>
      </div>
    </section>
  );
}
