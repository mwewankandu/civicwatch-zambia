import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { getStaffReport } from "@/lib/reports";
import { ready } from "@/lib/seed";
import { requireStaff } from "@/lib/session";
import { isReference, normalizeReference, statuses } from "@/lib/types";

export const metadata: Metadata = { title: "Update report" };

export default async function StaffReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await ready();
  await requireStaff();
  const { reference: raw } = await params;
  const query = await searchParams;
  const reference = normalizeReference(decodeURIComponent(raw));
  if (!isReference(reference)) notFound();
  const report = getStaffReport(reference);
  if (!report) notFound();
  const error = query.error ? t(`errors.${query.error}`) : undefined;

  return (
    <div className="mx-auto max-w-lg">
      <Link href="/staff" className="text-sm text-primary underline-offset-4 hover:underline">
        {t("staff.back")}
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <StatusBadge status={report.status} />
        {report.isDemo ? <span className="text-xs text-muted-foreground">{t("staff.sample")}</span> : null}
      </div>
      <h1 className="mt-2 font-heading text-3xl">{t(`category.${report.category}`)}</h1>
      <p className="font-mono text-sm">{report.reference}</p>
      <p className="mt-3">{report.description}</p>
      <p className="mt-2 text-sm text-muted-foreground">
        {report.area} · {report.landmark}
      </p>
      {report.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={report.photoUrl}
          alt={t("track.photo")}
          className="mt-3 aspect-[4/3] w-full rounded-xl object-cover"
        />
      ) : null}

      <section className="mt-4 rounded-xl bg-accent px-3 py-3 text-sm">
        <h2 className="font-medium">{t("staff.contact")}</h2>
        {report.reporterName || report.reporterPhone ? (
          <p className="mt-1">
            {report.reporterName || "—"}
            {report.reporterPhone ? ` · ${report.reporterPhone}` : ""}
          </p>
        ) : (
          <p className="mt-1">{t("staff.noContact")}</p>
        )}
      </section>

      {report.duplicateOf ? (
        <p className="mt-3 text-sm">
          <Link href={`/staff/reports/${report.duplicateOf}`} className="underline">
            {t("track.duplicate", { ref: report.duplicateOf })}
          </Link>
        </p>
      ) : null}

      {query.saved ? (
        <p className="mt-4 rounded-xl bg-emerald-100 px-3 py-3 text-sm text-emerald-950" role="status">
          {t("staff.saved")}
        </p>
      ) : null}
      {error && error !== `errors.${query.error}` ? (
        <p className="mt-4 rounded-xl bg-rose-100 px-3 py-3 text-sm text-rose-950" role="alert">
          {error}
        </p>
      ) : null}

      <form action={`/api/staff/reports/${report.reference}`} method="post" className="mt-4 space-y-3">
        <div className="space-y-1">
          <Label htmlFor="status">{t("staff.status")}</Label>
          <select
            id="status"
            name="status"
            defaultValue={report.status}
            className="h-12 w-full rounded-lg border border-input bg-card px-3 text-base"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {t(`status.${status}`)}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="note">{t("staff.note")}</Label>
          <Textarea id="note" name="note" maxLength={500} className="min-h-24 text-base md:text-base" />
          <p className="text-xs text-muted-foreground">{t("staff.noteHelp")}</p>
        </div>
        <div className="space-y-1">
          <Label htmlFor="rejection_reason">{t("staff.reason")}</Label>
          <Textarea
            id="rejection_reason"
            name="rejection_reason"
            defaultValue={report.rejectionReason ?? ""}
            maxLength={400}
            className="min-h-20 text-base md:text-base"
          />
          <p className="text-xs text-muted-foreground">{t("staff.reasonHelp")}</p>
        </div>
        <div className="space-y-1">
          <Label htmlFor="duplicate_of">{t("staff.duplicate")}</Label>
          <Input
            id="duplicate_of"
            name="duplicate_of"
            defaultValue={report.duplicateOf ?? ""}
            placeholder="CW-2026-000123"
            className="h-12 px-3 font-mono text-base md:text-base"
          />
          <p className="text-xs text-muted-foreground">{t("staff.duplicateHelp")}</p>
        </div>
        <Button type="submit" className="h-12 w-full text-base">
          {t("staff.save")}
        </Button>
      </form>

      <ol className="mt-6 space-y-3 border-l border-border pl-4">
        {report.events.map((event, index) => (
          <li key={`${event.createdAt}-${index}`}>
            <p className="font-medium">{t(`status.${event.status}`)}</p>
            <p className="text-sm text-muted-foreground">
              {formatWhen(event.createdAt)} · {event.actor === "resident" ? t("track.resident") : event.actor}
            </p>
            {event.note ? <p className="mt-1 text-sm">{event.note}</p> : null}
            {event.rejectionReason ? <p className="mt-1 text-sm">{event.rejectionReason}</p> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
