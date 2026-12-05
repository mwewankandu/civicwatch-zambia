import { demoAccount } from "@/lib/demo-account";
import { demoPoint } from "@/lib/areas";
import { ensureStaffUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { illustrationJpeg } from "@/lib/illustrations";
import { t } from "@/lib/i18n";
import { insertReport } from "@/lib/reports";
import { seedPlan, type SeedItem } from "@/lib/seed-data";
import type { Status } from "@/lib/types";

let preparing: Promise<void> | null = null;
let prepared = false;

const pipeline: Status[] = ["received", "under_review", "assigned", "in_progress", "resolved"];

function createdAt(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * 86_400_000).toISOString();
}

function eventsFor(item: SeedItem, startIso: string, duplicateOf: string | null) {
  const start = Date.parse(startIso);
  if (item.status === "rejected") {
    const rejectedAt = new Date(Math.min(Date.now() - 60_000, start + 20 * 3_600_000)).toISOString();
    return [
      {
        status: "received" as const,
        note: null,
        rejectionReason: null,
        duplicateOf: null,
        actor: "resident",
        createdAt: startIso,
      },
      {
        status: "rejected" as const,
        note: null,
        rejectionReason: item.rejectionReason ?? "Rejected",
        duplicateOf,
        actor: demoAccount.displayName,
        createdAt: rejectedAt,
      },
    ];
  }
  const endIndex = Math.max(0, pipeline.indexOf(item.status));
  const proposedEnd =
    item.status === "resolved" ? start + (item.resolveDays ?? 2) * 86_400_000 : Date.now() - 30 * 60_000;
  const safeEnd = Math.min(proposedEnd, Date.now() - 60_000);
  return pipeline.slice(0, endIndex + 1).map((status, index) => {
    const at = endIndex === 0 ? start : start + ((safeEnd - start) * index) / endIndex;
    const last = index === endIndex;
    return {
      status,
      note: last ? item.note ?? null : null,
      rejectionReason: null,
      duplicateOf: null,
      actor: index === 0 ? "resident" : demoAccount.displayName,
      createdAt: new Date(at).toISOString(),
    };
  });
}

async function mapPool<T, R>(
  items: T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const current = next;
      next += 1;
      results[current] = await fn(items[current], current);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return results;
}

export async function seedReportsIfEmpty(): Promise<number> {
  const existing = getDb().prepare("SELECT COUNT(*) AS n FROM reports").get() as { n: number };
  if (existing.n > 0) return 0;

  const photos = await mapPool(seedPlan, 4, (item, index) =>
    illustrationJpeg({
      category: item.category,
      label: t(`category.${item.category}`),
      caption: `${item.area} · ${item.landmark}`,
      salt: index + 1,
    }),
  );

  const referenceByPlace = new Map<string, string>();
  const originals = seedPlan.filter((item) => !item.duplicateOfPlace);
  const duplicates = seedPlan.filter((item) => item.duplicateOfPlace);

  const insertOne = (item: SeedItem, duplicateOf: string | null) => {
    const index = seedPlan.indexOf(item);
    const point = demoPoint(item.area, index + 1);
    const start = createdAt(item.createdDaysAgo);
    const events = eventsFor(item, start, duplicateOf);
    const last = events[events.length - 1];
    const reference = insertReport({
      category: item.category,
      description: item.description,
      landmark: item.landmark,
      area: item.area,
      latitude: point.lat,
      longitude: point.lng,
      photo: photos[index],
      reporterName: item.reporterName ?? null,
      reporterPhone: item.reporterPhone ?? null,
      status: item.status,
      rejectionReason: item.status === "rejected" ? item.rejectionReason ?? null : null,
      duplicateOf,
      isDemo: true,
      createdAt: start,
      updatedAt: last.createdAt,
      resolvedAt: item.status === "resolved" ? last.createdAt : null,
      events,
    });
    referenceByPlace.set(item.place, reference);
  };

  for (const item of originals) insertOne(item, null);
  for (const item of duplicates) {
    const original = item.duplicateOfPlace ? referenceByPlace.get(item.duplicateOfPlace) ?? null : null;
    insertOne(item, original);
  }

  console.log(`CivicWatch: loaded ${seedPlan.length} sample Lusaka reports.`);
  return seedPlan.length;
}

export async function seedDemo(): Promise<number> {
  ensureStaffUser();
  return seedReportsIfEmpty();
}

/** Opens the database, creates the desk login, and loads sample reports once. */
export function ready(): Promise<void> {
  getDb();
  if (prepared) return Promise.resolve();
  if (!preparing) {
    preparing = (async () => {
      try {
        ensureStaffUser();
        if (process.env.CIVICWATCH_SKIP_SEED !== "1") {
          await seedReportsIfEmpty();
        }
        prepared = true;
      } catch (error) {
        preparing = null;
        throw error;
      }
    })();
  }
  return preparing;
}

export function resetPrepared(): void {
  prepared = false;
  preparing = null;
}
