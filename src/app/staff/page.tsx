import type { Metadata } from "next";
import Link from "next/link";
import { ReportCard } from "@/components/report-card";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { listStaffReports, parseFilters } from "@/lib/reports";
import { ready } from "@/lib/seed";
import { requireStaff } from "@/lib/session";
import { categories, statuses } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Work queue" };

export default async function StaffQueuePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await ready();
  const staff = await requireStaff();
  const raw = await searchParams;
  const one = (key: string) => {
    const value = raw[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const queue = one("queue") === "all" ? "all" : "open";
  const filters = parseFilters({
    status: one("status"),
    category: one("category"),
    focus: one("focus"),
    queue,
  });
  const reports = listStaffReports({ ...filters, queue: filters.status ? undefined : queue });

  function href(next: Record<string, string | null>) {
    const params = new URLSearchParams();
    const merged: Record<string, string | undefined> = {
      queue,
      status: filters.status,
      category: filters.category,
      focus: filters.focus,
    };
    for (const [key, value] of Object.entries(next)) {
      if (value) merged[key] = value;
      else delete merged[key];
    }
    for (const [key, value] of Object.entries(merged)) {
      if (value) params.set(key, value);
    }
    const text = params.toString();
    return text ? `/staff?${text}` : "/staff";
  }

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl">{t("staff.queueTitle")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("staff.queueLede")}</p>
          <p className="mt-1 text-sm">{staff.displayName}</p>
        </div>
        <form action="/api/staff/logout" method="post">
          <Button type="submit" variant="outline" className="h-11">
            {t("staff.signOut")}
          </Button>
        </form>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href={href({ queue: "open", status: null })}
          className={cn(
            "inline-flex min-h-11 items-center rounded-full border px-3 text-sm",
            queue === "open" && !filters.status ? "border-primary bg-primary text-primary-foreground" : "bg-card",
          )}
        >
          {t("staff.openQueue")}
        </Link>
        <Link
          href={href({ queue: "all", status: null })}
          className={cn(
            "inline-flex min-h-11 items-center rounded-full border px-3 text-sm",
            queue === "all" && !filters.status ? "border-primary bg-primary text-primary-foreground" : "bg-card",
          )}
        >
          {t("staff.allReports")}
        </Link>
        <Link
          href={href({ focus: filters.focus === "cleanup" ? null : "cleanup" })}
          className={cn(
            "inline-flex min-h-11 items-center rounded-full border px-3 text-sm",
            filters.focus === "cleanup" ? "border-primary bg-primary text-primary-foreground" : "bg-card",
          )}
        >
          {t("dashboard.cleanup")}
        </Link>
        {statuses.map((status) => (
          <Link
            key={status}
            href={href({ status: filters.status === status ? null : status, queue: null })}
            className={cn(
              "inline-flex min-h-11 items-center rounded-full border px-3 text-sm",
              filters.status === status ? "border-primary bg-primary text-primary-foreground" : "bg-card",
            )}
          >
            {t(`status.${status}`)}
          </Link>
        ))}
      </div>
      <div className="mt-2 flex gap-2 overflow-x-auto">
        {categories.map((category) => (
          <Link
            key={category}
            href={href({ category: filters.category === category ? null : category })}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center rounded-full border px-3 text-sm",
              filters.category === category ? "border-primary bg-primary text-primary-foreground" : "bg-card",
            )}
          >
            {t(`category.${category}`)}
          </Link>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        {reports.length === 0 ? (
          <p className="rounded-xl bg-card p-4 text-sm ring-1 ring-foreground/10">{t("staff.empty")}</p>
        ) : (
          reports.map((report) => (
            <ReportCard
              key={report.reference}
              report={report}
              href={`/staff/reports/${report.reference}`}
              phone={report.reporterPhone}
            />
          ))
        )}
      </div>
    </div>
  );
}
