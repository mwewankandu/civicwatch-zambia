import type { Metadata } from "next";
import Link from "next/link";
import { MapView } from "@/components/map-view";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatWhen } from "@/lib/format";
import { t } from "@/lib/i18n";
import { getPublicReport } from "@/lib/reports";
import { ready } from "@/lib/seed";
import { isReference, normalizeReference } from "@/lib/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ reference: string }>;
}): Promise<Metadata> {
  const { reference } = await params;
  return { title: normalizeReference(reference) };
}

function actorLabel(actor: string): string {
  return actor === "resident" ? t("track.resident") : actor;
}

export default async function TrackDetailPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  await ready();
  const { reference: raw } = await params;
  const reference = normalizeReference(decodeURIComponent(raw));
  const report = isReference(reference) ? getPublicReport(reference) : null;

  return (
    <div className="mx-auto max-w-lg">
      <form action="/track" method="get" className="flex gap-2">
        <Label htmlFor="ref" className="sr-only">
          {t("track.label")}
        </Label>
        <Input
          id="ref"
          name="ref"
          defaultValue={reference}
          className="h-12 px-3 font-mono text-base md:text-base"
        />
        <Button type="submit" variant="outline" className="h-12">
          {t("track.submit")}
        </Button>
      </form>

      {!isReference(reference) ? (
        <p className="mt-4" role="status">
          {t("track.invalid")}
        </p>
      ) : !report ? (
        <p className="mt-4" role="status">
          {t("track.missing")}
        </p>
      ) : (
        <article className="mt-5 space-y-4">
          <header>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={report.status} />
              {report.isDemo ? (
                <span className="text-xs text-muted-foreground">{t("staff.sample")}</span>
              ) : null}
            </div>
            <h1 className="mt-2 font-heading text-3xl">{t(`category.${report.category}`)}</h1>
            <p className="mt-1 font-mono text-sm">{report.reference}</p>
          </header>

          {report.duplicateOf ? (
            <p className="rounded-xl bg-accent px-3 py-3 text-sm">
              <Link href={`/track/${report.duplicateOf}`} className="font-medium underline">
                {t("track.duplicate", { ref: report.duplicateOf })}
              </Link>
            </p>
          ) : null}

          {report.status === "rejected" && report.rejectionReason ? (
            <section className="rounded-xl bg-rose-100 px-3 py-3 text-sm text-rose-950">
              <h2 className="font-medium">{t("track.rejected")}</h2>
              <p className="mt-1">{report.rejectionReason}</p>
            </section>
          ) : null}

          {report.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={report.photoUrl}
              alt={t("track.photo")}
              width={640}
              height={420}
              className="aspect-[4/3] w-full rounded-xl object-cover"
            />
          ) : null}

          <p>{report.description}</p>
          <dl className="grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
            <dt className="text-muted-foreground">{t("track.area")}</dt>
            <dd>{report.area}</dd>
            <dt className="text-muted-foreground">{t("track.landmark")}</dt>
            <dd>{report.landmark}</dd>
            <dt className="text-muted-foreground">{t("track.reported")}</dt>
            <dd>{formatWhen(report.createdAt)}</dd>
          </dl>

          <MapView
            lat={report.latitude}
            lng={report.longitude}
            className="h-52"
            label={t("report.mapLabel")}
            markers={[
              {
                lat: report.latitude,
                lng: report.longitude,
                reference: report.reference,
                label: t(`category.${report.category}`),
                area: report.landmark,
                status: report.status,
              },
            ]}
          />

          <section>
            <h2 className="font-heading text-xl">{t("track.history")}</h2>
            <ol className="mt-3 space-y-3 border-l border-border pl-4">
              {report.events.map((event, index) => (
                <li key={`${event.createdAt}-${index}`}>
                  <p className="font-medium">{t(`status.${event.status}`)}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatWhen(event.createdAt)} · {actorLabel(event.actor)}
                  </p>
                  {event.duplicateOf ? (
                    <p className="mt-1 text-sm">
                      {t("track.duplicateEvent", { ref: event.duplicateOf })}
                    </p>
                  ) : null}
                  {event.note ? <p className="mt-1 text-sm">{event.note}</p> : null}
                  {event.rejectionReason ? <p className="mt-1 text-sm">{event.rejectionReason}</p> : null}
                </li>
              ))}
            </ol>
          </section>
        </article>
      )}
    </div>
  );
}
