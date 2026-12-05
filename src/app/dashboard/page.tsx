import type { Metadata } from "next";
import Link from "next/link";
import { MapView } from "@/components/map-view";
import { ReportCard } from "@/components/report-card";
import { Button } from "@/components/ui/button";
import { constituencies } from "@/lib/areas";
import { config } from "@/lib/config";
import { t } from "@/lib/i18n";
import { countByStatus, listPublicReports, parseFilters } from "@/lib/reports";
import { ready } from "@/lib/seed";
import { categories, statuses } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Reports" };

function queryHref(
  current: { status?: string; category?: string; area?: string; focus?: string },
  next: Record<string, string | null>,
) {
  const merged: Record<string, string | undefined> = { ...current };
  for (const [key, value] of Object.entries(next)) {
    if (value) merged[key] = value;
    else delete merged[key];
  }
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    if (value) params.set(key, value);
  }
  const text = params.toString();
  return text ? `/dashboard?${text}` : "/dashboard";
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await ready();
  const raw = await searchParams;
  const one = (key: string) => {
    const value = raw[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const filters = parseFilters({
    status: one("status"),
    category: one("category"),
    area: one("area"),
    focus: one("focus"),
  });
  const current = {
    status: filters.status,
    category: filters.category,
    area: filters.area,
    focus: filters.focus,
  };
  const reports = listPublicReports(filters);
  const counts = countByStatus(filters);
  const cleanupOn = filters.focus === "cleanup" && !filters.category;

  return (
    <div>
      <h1 className="font-heading text-3xl">{t("dashboard.title", { city: config.cityName })}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{t("dashboard.lede")}</p>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        <FilterLink
          href={queryHref(current, { status: null })}
          active={!filters.status}
          label={t("dashboard.all")}
          count={Object.values(counts).reduce((sum, value) => sum + value, 0)}
        />
        {statuses.map((status) => (
          <FilterLink
            key={status}
            href={queryHref(current, { status: filters.status === status ? null : status })}
            active={filters.status === status}
            label={t(`status.${status}`)}
            count={counts[status]}
          />
        ))}
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        <Link
          href={queryHref(current, { focus: cleanupOn ? null : "cleanup", category: null })}
          className={cn(
            "inline-flex min-h-11 shrink-0 items-center rounded-full border px-3 text-sm",
            cleanupOn ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card",
          )}
        >
          {t("dashboard.cleanup")}
        </Link>
        {categories.map((category) => (
          <Link
            key={category}
            href={queryHref(current, {
              category: filters.category === category ? null : category,
              focus: null,
            })}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center rounded-full border px-3 text-sm",
              filters.category === category
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card",
            )}
          >
            {t(`category.${category}`)}
          </Link>
        ))}
      </div>

      <form action="/dashboard" method="get" className="mt-3 flex gap-2">
        {filters.status ? <input type="hidden" name="status" value={filters.status} /> : null}
        {filters.category ? <input type="hidden" name="category" value={filters.category} /> : null}
        {filters.focus && !filters.category ? <input type="hidden" name="focus" value={filters.focus} /> : null}
        <label className="sr-only" htmlFor="area">
          {t("dashboard.allAreas")}
        </label>
        <select
          id="area"
          name="area"
          defaultValue={filters.area ?? ""}
          className="h-12 min-w-0 flex-1 rounded-lg border border-input bg-card px-3 text-base"
        >
          <option value="">{t("dashboard.allAreas")}</option>
          {constituencies.map((area) => (
            <option key={area.name} value={area.name}>
              {area.name}
            </option>
          ))}
        </select>
        <Button type="submit" variant="outline" className="h-12 px-4">
          {t("dashboard.apply")}
        </Button>
      </form>
      <p className="mt-2 text-sm text-muted-foreground">{t("dashboard.areaHelp")}</p>
      <p className="mt-3 text-sm">{t("dashboard.listFirst", { count: reports.length })}</p>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <div className="order-2 space-y-3 lg:order-1 lg:col-span-3">
          {reports.length === 0 ? (
            <p className="rounded-xl bg-card p-4 text-sm ring-1 ring-foreground/10">{t("dashboard.empty")}</p>
          ) : (
            reports.map((report) => (
              <ReportCard key={report.reference} report={report} href={`/track/${report.reference}`} />
            ))
          )}
        </div>
        <div className="order-1 lg:order-2 lg:col-span-2 lg:sticky lg:top-20 lg:self-start">
          <MapView
            lat={-15.42}
            lng={28.3}
            fit
            className="h-64 lg:h-[32rem]"
            label={t("dashboard.mapLabel")}
            markers={reports.map((report) => ({
              lat: report.latitude,
              lng: report.longitude,
              reference: report.reference,
              label: t(`category.${report.category}`),
              area: report.area,
              status: report.status,
            }))}
          />
        </div>
      </div>
    </div>
  );
}

function FilterLink({
  href,
  active,
  label,
  count,
}: {
  href: string;
  active: boolean;
  label: string;
  count: number;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex min-h-11 min-w-16 shrink-0 flex-col justify-center rounded-xl px-3 py-1",
        active ? "bg-primary text-primary-foreground" : "bg-card ring-1 ring-foreground/10",
      )}
      aria-current={active ? "true" : undefined}
    >
      <span className="text-lg leading-none font-semibold tabular-nums">{count}</span>
      <span className="text-xs">{label}</span>
    </Link>
  );
}
