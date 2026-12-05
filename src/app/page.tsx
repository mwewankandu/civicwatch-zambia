import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { ReportCard } from "@/components/report-card";
import { config } from "@/lib/config";
import { t } from "@/lib/i18n";
import { listPublicReports } from "@/lib/reports";
import { ready } from "@/lib/seed";
import { leadershipSummary } from "@/lib/summary";
import { cn } from "@/lib/utils";

export default async function HomePage() {
  // Layout and page render together, so the page must wait for the database too.
  await ready();
  const summary = leadershipSummary();
  const latest = listPublicReports().slice(0, 4);
  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-sm font-medium text-primary">{config.councilName}</p>
      <h1 className="mt-1 font-heading text-4xl leading-tight">
        {t("home.title", { city: config.cityName })}
      </h1>
      <p className="mt-3 text-base text-muted-foreground">
        {t("home.lede", { council: config.councilName })}
      </p>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <Link href="/report" className={cn(buttonVariants(), "h-12 text-base")}>
          {t("home.reportCta")}
        </Link>
        <Link href="/track" className={cn(buttonVariants({ variant: "outline" }), "h-12 text-base")}>
          {t("home.trackCta")}
        </Link>
      </div>
      <Link href="/progress" className="mt-3 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline">
        {t("home.progressCta")}
      </Link>

      <dl className="mt-6 grid grid-cols-3 gap-2">
        <Stat label={t("home.openClean")} value={summary.cleanlinessOpen} />
        <Stat label={t("home.openAll")} value={summary.open} />
        <Stat label={t("home.resolved")} value={summary.resolved} />
      </dl>
      {summary.includesDemo ? (
        <p className="mt-3 text-sm text-muted-foreground">{t("home.demoNote")}</p>
      ) : null}

      <h2 className="mt-8 font-heading text-2xl">{t("home.latest")}</h2>
      {latest.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{t("home.empty")}</p>
      ) : (
        <div className="mt-3 space-y-3">
          {latest.map((report) => (
            <ReportCard key={report.reference} report={report} href={`/track/${report.reference}`} />
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-card p-3 ring-1 ring-foreground/10">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-heading text-2xl tabular-nums">{value}</dd>
    </div>
  );
}
