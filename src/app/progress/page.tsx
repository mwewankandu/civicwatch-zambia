import type { Metadata } from "next";
import Link from "next/link";
import { MapView } from "@/components/map-view";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { config } from "@/lib/config";
import { formatDurationDays } from "@/lib/format";
import { t } from "@/lib/i18n";
import { ready } from "@/lib/seed";
import { leadershipSummary } from "@/lib/summary";

export const metadata: Metadata = { title: "Clean-up progress" };

export default async function ProgressPage() {
  await ready();
  const summary = leadershipSummary();
  const maxCategory = Math.max(1, ...summary.byCategory.map((item) => item.total));
  return (
    <div>
      <p className="text-sm font-medium text-primary">{config.councilName}</p>
      <h1 className="mt-1 font-heading text-4xl">{t("progress.title")}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        {t("progress.lede", { council: config.councilName })}
      </p>
      {summary.includesDemo ? (
        <p className="mt-3 max-w-2xl rounded-xl bg-accent px-3 py-3 text-sm text-accent-foreground">
          {t("progress.demoNote")}
        </p>
      ) : null}

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label={t("progress.open")}
          value={String(summary.open)}
          hint={t("progress.openHint", { count: summary.cleanlinessOpen })}
        />
        <Stat
          label={t("progress.resolved")}
          value={String(summary.resolved)}
          hint={t("progress.resolvedHint", { count: summary.cleanlinessResolved })}
        />
        <Stat
          label={t("progress.average")}
          value={formatDurationDays(summary.averageDays)}
          hint={t("progress.averageHelp")}
        />
        <Stat label={t("progress.rejected")} value={String(summary.rejected)} />
      </div>

      <section className="mt-8">
        <h2 className="font-heading text-2xl">{t("progress.hotspots")}</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{t("progress.hotspotsHelp")}</p>
        {summary.hotspots.length === 0 ? (
          <p className="mt-3 text-sm">{t("progress.none")}</p>
        ) : (
          <ol className="mt-3 grid gap-2 sm:grid-cols-2">
            {summary.hotspots.map((area, index) => (
              <li key={area.area} className="rounded-xl bg-card p-3 ring-1 ring-foreground/10">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-heading text-lg">
                    {index + 1}. {area.area}
                  </h3>
                  <span className="text-sm tabular-nums">
                    {t("progress.hotspotMeta", { count: area.cleanlinessOpen })}
                  </span>
                </div>
                <Link
                  href={`/dashboard?area=${encodeURIComponent(area.area)}&focus=cleanup`}
                  className="mt-1 inline-block text-sm text-primary underline-offset-4 hover:underline"
                >
                  {t("progress.seeReports")}
                </Link>
              </li>
            ))}
          </ol>
        )}
        <div className="mt-4">
          <MapView
            lat={-15.42}
            lng={28.3}
            fit
            className="h-72 lg:h-96"
            label={t("progress.mapLabel")}
            markers={summary.mapPoints.map((point) => ({
              lat: point.latitude,
              lng: point.longitude,
              reference: point.reference,
              label: t(`category.${point.category}`),
              area: `${point.area} · ${point.landmark}`,
              hotspot: point.hotspot,
            }))}
          />
          <p className="mt-2 text-xs text-muted-foreground">
            {t("progress.mapLabel")}. © OpenStreetMap
          </p>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-heading text-2xl">{t("progress.byArea")}</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {summary.byArea.map((area) => (
            <li key={area.area} className="rounded-xl bg-card p-3 ring-1 ring-foreground/10">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-heading text-lg">{area.area}</h3>
                <span className="text-sm">{t("progress.openShort", { count: area.open })}</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("progress.resolvedShort", { count: area.resolved })}
                {" · "}
                {t("progress.cleanShort", { count: area.cleanlinessOpen })}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="font-heading text-2xl">{t("progress.byCategory")}</h2>
        <ul className="mt-3 space-y-3">
          {summary.byCategory.map((item) => (
            <li key={item.category}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium">{t(`category.${item.category}`)}</span>
                <span className="text-muted-foreground">
                  {t("progress.totalShort", { count: item.total })}
                  {" · "}
                  {t("progress.resolvedShort", { count: item.resolved })}
                </span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-muted">
                <div
                  className="h-2 rounded-full bg-primary"
                  style={{ width: `${Math.round((item.total / maxCategory) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="font-heading text-3xl tabular-nums">{value}</CardTitle>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </CardHeader>
    </Card>
  );
}
