import { Client } from "@notionhq/client";
import { unstable_cache } from "next/cache";
import { Room } from "./types";
import { ROOMS, OPENING_HOURS } from "./constants";

export type OpeningHoursMap = typeof OPENING_HOURS;

const notion = new Client({ auth: process.env.NOTION_API_KEY });

// ---------------------------------------------------------------------------
// Property helpers — work with v5 API response shapes
// ---------------------------------------------------------------------------

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyProp = Record<string, any>;

function extractText(prop: AnyProp | undefined): string {
  if (!prop) return "";
  if (prop.type === "title") return prop.title?.[0]?.plain_text ?? "";
  if (prop.type === "rich_text") return prop.rich_text?.[0]?.plain_text ?? "";
  if (prop.type === "url") return (prop.url as string | null) ?? "";
  return "";
}

function extractNumber(prop: AnyProp | undefined): number {
  if (!prop || prop.type !== "number") return 0;
  return (prop.number as number | null) ?? 0;
}

function extractMultiSelect(prop: AnyProp | undefined): string[] {
  if (!prop || prop.type !== "multi_select") return [];
  return ((prop.multi_select as Array<{ name: string }>) ?? []).map((o) => o.name);
}

function extractCheckbox(prop: AnyProp | undefined): boolean {
  if (!prop || prop.type !== "checkbox") return false;
  return (prop.checkbox as boolean) ?? false;
}

// ---------------------------------------------------------------------------
// Fetchers (raw, no caching)
// ---------------------------------------------------------------------------

async function fetchRoomsFromNotion(): Promise<Room[]> {
  const dataSourceId = process.env.NOTION_ROOMS_DB_ID;
  if (!dataSourceId) throw new Error("NOTION_ROOMS_DB_ID not set");

  const response = await notion.dataSources.query({
    data_source_id: dataSourceId,
    filter: { property: "Active", type: "checkbox", checkbox: { equals: true } },
    sorts: [{ property: "Sort Order", direction: "ascending" }],
  });

  return response.results
    .filter((item) => item.object === "page" && "properties" in item)
    .map((page) => {
      const props = (page as { properties: Record<string, AnyProp> }).properties;
      return {
        id: extractText(props["Room ID"]) || page.id,
        name: extractText(props["Name"]),
        description: extractText(props["Description"]),
        capacity: extractNumber(props["Capacity"]),
        pricePerHour: extractNumber(props["Price Per Hour"]),
        features: extractMultiSelect(props["Features"]),
        imageUrl: extractText(props["Image URL"]),
      } satisfies Room;
    });
}

async function fetchOpeningHoursFromNotion(): Promise<OpeningHoursMap> {
  const dataSourceId = process.env.NOTION_OPENING_HOURS_DB_ID;
  if (!dataSourceId) throw new Error("NOTION_OPENING_HOURS_DB_ID not set");

  const response = await notion.dataSources.query({ data_source_id: dataSourceId });

  const hours: Partial<OpeningHoursMap> = {};
  for (const item of response.results) {
    if (item.object !== "page" || !("properties" in item)) continue;
    const props = (item as { properties: Record<string, AnyProp> }).properties;
    const dayRaw = extractText(props["Day"]).toLowerCase();
    const day = dayRaw as keyof OpeningHoursMap;
    if (!(day in OPENING_HOURS)) continue;
    if (extractCheckbox(props["Closed"])) continue;
    const open = extractText(props["Open Time"]);
    const close = extractText(props["Close Time"]);
    if (open && close) hours[day] = { open, close };
  }

  // Merge with defaults so any missing days fall back to constants
  return { ...OPENING_HOURS, ...hours };
}

// ---------------------------------------------------------------------------
// Cached exports — these are what the rest of the app imports
// ---------------------------------------------------------------------------

/**
 * Returns the list of active rooms from Notion, cached for 5 minutes.
 * Falls back to hardcoded constants if Notion is unreachable.
 */
export const getRooms = unstable_cache(
  async (): Promise<Room[]> => {
    try {
      return await fetchRoomsFromNotion();
    } catch (err) {
      console.error("[Notion] Failed to fetch rooms, using fallback constants:", err);
      return ROOMS;
    }
  },
  ["notion-rooms"],
  { revalidate: 300, tags: ["notion-rooms"] }
);

/**
 * Returns opening hours from Notion, cached for 1 hour.
 * Falls back to hardcoded constants if Notion is unreachable.
 */
export const getOpeningHours = unstable_cache(
  async (): Promise<OpeningHoursMap> => {
    try {
      return await fetchOpeningHoursFromNotion();
    } catch (err) {
      console.error("[Notion] Failed to fetch opening hours, using fallback constants:", err);
      return OPENING_HOURS;
    }
  },
  ["notion-hours"],
  { revalidate: 3600, tags: ["notion-hours"] }
);
