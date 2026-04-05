import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/revalidate
 * Purges the Notion content cache so the next request re-fetches from Notion.
 *
 * Requires header:  x-revalidate-secret: <NOTION_REVALIDATE_SECRET env var>
 *
 * Usage (e.g. after editing Notion content):
 *   curl -X POST https://your-site.com/api/revalidate \
 *        -H "x-revalidate-secret: your-secret"
 */
export async function POST(request: NextRequest) {
  const secret = request.headers.get("x-revalidate-secret");

  if (!process.env.NOTION_REVALIDATE_SECRET || secret !== process.env.NOTION_REVALIDATE_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  revalidateTag("notion-rooms", { expire: 0 });
  revalidateTag("notion-hours", { expire: 0 });

  return NextResponse.json({ revalidated: true, now: Date.now() });
}
