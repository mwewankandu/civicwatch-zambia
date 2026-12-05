import type { Metadata } from "next";
import Link from "next/link";
import { CopyReference } from "@/components/copy-reference";
import { buttonVariants } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { getPublicReport } from "@/lib/reports";
import { ready } from "@/lib/seed";
import { isReference, normalizeReference } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Report received" };

export default async function SentPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  await ready();
  const params = await searchParams;
  const reference = params.ref ? normalizeReference(params.ref) : "";
  const report = isReference(reference) ? getPublicReport(reference) : null;
  if (!report) {
    return (
      <div className="mx-auto max-w-lg">
        <h1 className="font-heading text-3xl">{t("sent.title")}</h1>
        <p className="mt-3">{t("sent.missing")}</p>
        <Link href="/track" className={cn(buttonVariants(), "mt-4 inline-flex h-12")}>
          {t("sent.track")}
        </Link>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-lg">
      <p className="text-sm font-medium text-primary">{t("status.received")}</p>
      <h1 className="mt-1 font-heading text-3xl">{t("sent.title")}</h1>
      <p className="mt-4 font-mono text-3xl tracking-wide">{report.reference}</p>
      <p className="mt-3 text-muted-foreground">{t("sent.lede")}</p>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <CopyReference value={report.reference} />
        <Link href={`/track/${report.reference}`} className={cn(buttonVariants(), "h-12 text-base")}>
          {t("sent.track")}
        </Link>
        <Link href="/dashboard" className={cn(buttonVariants({ variant: "outline" }), "h-12 text-base")}>
          {t("sent.dashboard")}
        </Link>
      </div>
    </div>
  );
}
