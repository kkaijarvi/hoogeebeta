import { getLandingContent } from "@/lib/content";
import LanguageRoot from "@/components/LanguageRoot";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const content = await getLandingContent({ teamId: null });
  return (
    <div className="flex-1 flex justify-center px-3 py-6 sm:py-10">
      <LanguageRoot content={content} />
    </div>
  );
}

