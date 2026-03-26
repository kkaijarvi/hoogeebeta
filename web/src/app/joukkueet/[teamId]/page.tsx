import { getLandingContent } from "@/lib/content";
import { TEAMS } from "@/lib/constants";
import TeamRoot from "@/components/TeamRoot";
import HallitusGate from "@/components/HallitusGate";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ teamId: string }> };

export default async function TeamPage({ params }: Props) {
  const { teamId } = await params;
  const valid = (TEAMS as readonly string[]).includes(teamId);
  if (!valid) notFound();

  const content = await getLandingContent({ teamId });

  if (teamId === "HALLITUS") {
    return (
      <div className="flex-1 flex justify-center px-3 py-6 sm:py-10">
        <HallitusGate teamId={teamId} content={content} />
      </div>
    );
  }

  return (
    <div className="flex-1 flex justify-center px-3 py-6 sm:py-10">
      <TeamRoot teamId={teamId} content={content} />
    </div>
  );
}



