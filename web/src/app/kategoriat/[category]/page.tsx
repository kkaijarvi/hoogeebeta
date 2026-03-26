import { notFound } from "next/navigation";
import {
  TEAM_CATEGORIES,
  TEAMS_BY_CATEGORY,
  TEAM_CATEGORY_LABELS,
  type TeamCategory,
} from "@/lib/constants";
import { getLandingContent } from "@/lib/content";
import CategoryPageWithFooter from "@/components/CategoryPageWithFooter";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ category: string }> };

function isValidCategory(cat: string): cat is TeamCategory {
  return (TEAM_CATEGORIES as readonly string[]).includes(cat);
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  if (!isValidCategory(category)) notFound();

  const teams = TEAMS_BY_CATEGORY[category];
  const title = TEAM_CATEGORY_LABELS[category];
  const content = await getLandingContent({ teamId: null });
  const officeContent = content.office;
  const planUrl = content["next-practices"]?.planUrl ?? "";

  return (
    <div className="flex-1 flex flex-col items-center px-3 py-6 sm:py-10">
      <CategoryPageWithFooter
        title={title}
        teams={teams}
        officeContent={officeContent}
        planUrl={planUrl}
      />
    </div>
  );
}
