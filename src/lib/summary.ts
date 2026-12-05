import { constituencies } from "@/lib/areas";
import { getDb } from "@/lib/db";
import {
  categories,
  isCleanliness,
  type Category,
  type Status,
} from "@/lib/types";

type SummaryRow = {
  reference: string;
  category: Category;
  area: string;
  status: Status;
  latitude: number;
  longitude: number;
  landmark: string;
  created_at: string;
  resolved_at: string | null;
  is_demo: number;
};

export type AreaSummary = {
  area: string;
  total: number;
  open: number;
  resolved: number;
  cleanlinessOpen: number;
};

export type CategorySummary = {
  category: Category;
  total: number;
  open: number;
  resolved: number;
};

export type MapPoint = {
  reference: string;
  latitude: number;
  longitude: number;
  category: Category;
  area: string;
  landmark: string;
  hotspot: boolean;
};

export type LeadershipSummary = {
  total: number;
  open: number;
  resolved: number;
  rejected: number;
  cleanlinessOpen: number;
  cleanlinessResolved: number;
  averageDays: number | null;
  includesDemo: boolean;
  byArea: AreaSummary[];
  byCategory: CategorySummary[];
  hotspots: AreaSummary[];
  mapPoints: MapPoint[];
};

function isOpen(status: Status): boolean {
  return status !== "resolved" && status !== "rejected";
}

/**
 * Figures for the leadership page. Fine at pilot scale (hundreds or a few
 * thousand of reports). Move the counts into SQL if the file grows large.
 */
export function leadershipSummary(): LeadershipSummary {
  const rows = getDb()
    .prepare(
      `SELECT reference, category, area, status, latitude, longitude, landmark,
              created_at, resolved_at, is_demo
       FROM reports`,
    )
    .all() as SummaryRow[];

  const byArea = constituencies.map((area) => ({
    area: area.name,
    total: 0,
    open: 0,
    resolved: 0,
    cleanlinessOpen: 0,
  }));
  const areaIndex = new Map(byArea.map((item, index) => [item.area, index]));
  const byCategory = categories.map((category) => ({
    category,
    total: 0,
    open: 0,
    resolved: 0,
  }));
  const categoryIndex = new Map(byCategory.map((item, index) => [item.category, index]));

  let open = 0;
  let resolved = 0;
  let rejected = 0;
  let cleanlinessOpen = 0;
  let cleanlinessResolved = 0;
  let resolveMs = 0;
  let resolveCount = 0;

  for (const row of rows) {
    const area = areaIndex.has(row.area) ? byArea[areaIndex.get(row.area)!] : undefined;
    const category = byCategory[categoryIndex.get(row.category)!];
    if (area) area.total += 1;
    if (category) category.total += 1;
    if (row.status === "resolved") {
      resolved += 1;
      if (area) area.resolved += 1;
      if (category) category.resolved += 1;
      if (isCleanliness(row.category)) cleanlinessResolved += 1;
      if (row.resolved_at) {
        const days = Date.parse(row.resolved_at) - Date.parse(row.created_at);
        if (days >= 0) {
          resolveMs += days;
          resolveCount += 1;
        }
      }
    } else if (row.status === "rejected") {
      rejected += 1;
    } else {
      open += 1;
      if (area) area.open += 1;
      if (category) category.open += 1;
      if (isCleanliness(row.category)) {
        cleanlinessOpen += 1;
        if (area) area.cleanlinessOpen += 1;
      }
    }
  }

  const hotspots = [...byArea]
    .filter((area) => area.cleanlinessOpen > 0)
    .sort((a, b) => b.cleanlinessOpen - a.cleanlinessOpen || a.area.localeCompare(b.area));
  const top = hotspots[0]?.cleanlinessOpen ?? 0;
  const hotspotAreas = new Set(
    hotspots.filter((area) => area.cleanlinessOpen >= 3 || area.cleanlinessOpen === top).map(
      (area) => area.area,
    ),
  );

  const mapPoints: MapPoint[] = rows
    .filter((row) => isOpen(row.status) && isCleanliness(row.category))
    .map((row) => ({
      reference: row.reference,
      latitude: row.latitude,
      longitude: row.longitude,
      category: row.category,
      area: row.area,
      landmark: row.landmark,
      hotspot: hotspotAreas.has(row.area),
    }));

  return {
    total: rows.length,
    open,
    resolved,
    rejected,
    cleanlinessOpen,
    cleanlinessResolved,
    averageDays: resolveCount ? resolveMs / resolveCount / 86_400_000 : null,
    includesDemo: rows.some((row) => row.is_demo === 1),
    byArea,
    byCategory,
    hotspots,
    mapPoints,
  };
}
