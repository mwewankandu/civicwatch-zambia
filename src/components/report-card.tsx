import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/status-badge";
import { formatRelative } from "@/lib/format";
import { t } from "@/lib/i18n";
import type { PublicReport, StaffReport } from "@/lib/types";

export function ReportCard({
  report,
  href,
  phone,
}: {
  report: PublicReport | StaffReport;
  href: string;
  phone?: string | null;
}) {
  return (
    <article className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
      <Link href={href} className="flex gap-3 p-3">
        {report.photoUrl ? (
          // User and sample photos are served by a route, not the image optimizer.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={report.photoUrl}
            alt=""
            width={160}
            height={160}
            loading="lazy"
            decoding="async"
            className="h-20 w-20 shrink-0 rounded-lg object-cover"
          />
        ) : (
          <span className="h-20 w-20 shrink-0 rounded-lg bg-muted" />
        )}
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-1.5">
            <StatusBadge status={report.status} />
            {report.isDemo ? (
              <Badge variant="outline" className="h-auto">
                {t("staff.sample")}
              </Badge>
            ) : null}
            {report.duplicateOf ? (
              <Badge variant="outline" className="h-auto">
                {t("track.duplicateShort")}
              </Badge>
            ) : null}
          </span>
          <span className="mt-1 block font-heading text-lg leading-snug">
            {t(`category.${report.category}`)}
          </span>
          <span className="mt-0.5 block text-sm text-muted-foreground">
            {report.area} · {report.landmark}
          </span>
          <span className="mt-1 line-clamp-2 block text-sm">{report.description}</span>
          <span className="mt-1 block text-sm text-muted-foreground">
            {report.reference} · {formatRelative(report.createdAt)}
          </span>
          {phone ? <span className="mt-1 block text-sm">{phone}</span> : null}
        </span>
      </Link>
    </article>
  );
}
