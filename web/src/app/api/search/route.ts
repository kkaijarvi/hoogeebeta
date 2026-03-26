import { NextRequest, NextResponse } from "next/server";
import { getLandingContent } from "@/lib/content";
import { TEAMS } from "@/lib/constants";
import {
  contentToSearchEntries,
  getSectionLabel,
  getSnippet,
} from "@/lib/search";

export type SearchResult = {
  pagePath: string;
  pageLabel: string;
  sectionId: string;
  sectionLabel: string;
  snippet: string;
};

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) {
    return NextResponse.json({ results: [] as SearchResult[] });
  }

  const qLower = q.toLowerCase();

  try {
    const [clubContent, ...teamContents] = await Promise.all([
      getLandingContent({ teamId: null }),
      ...TEAMS.map((teamId) => getLandingContent({ teamId })),
    ]);

    const results: SearchResult[] = [];

    const addPage = (
      pagePath: string,
      pageLabel: string,
      content: Awaited<ReturnType<typeof getLandingContent>>
    ) => {
      const entries = contentToSearchEntries(content);
      for (const { sectionId, text } of entries) {
        if (!text.toLowerCase().includes(qLower)) continue;
        results.push({
          pagePath,
          pageLabel,
          sectionId,
          sectionLabel: getSectionLabel(sectionId),
          snippet: getSnippet(text, q),
        });
      }
    };

    addPage("/", "Etusivu", clubContent);
    TEAMS.forEach((teamId, i) => {
      addPage(`/joukkueet/${teamId}`, teamId, teamContents[i]);
    });

    return NextResponse.json({ results });
  } catch (e) {
    console.error("Search error:", e);
    return NextResponse.json({ results: [] as SearchResult[] });
  }
}
