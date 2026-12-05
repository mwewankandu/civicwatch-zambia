import type { Metadata } from "next";
import { ReportForm } from "@/components/report-form";
import { config } from "@/lib/config";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Report a problem" };

export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const initialError = params.error ? t(`errors.${params.error}`) : undefined;
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-heading text-3xl">{t("report.title")}</h1>
      <p className="mt-2 text-muted-foreground">{t("report.lede", { council: config.councilName })}</p>
      <div className="mt-5">
        <ReportForm initialError={initialError === `errors.${params.error}` ? undefined : initialError} />
      </div>
    </div>
  );
}
