import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { t } from "@/lib/i18n";
import { normalizeReference } from "@/lib/types";

export const metadata: Metadata = { title: "Track a report" };

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const params = await searchParams;
  if (params.ref && params.ref.trim()) {
    redirect(`/track/${encodeURIComponent(normalizeReference(params.ref))}`);
  }
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-heading text-3xl">{t("track.title")}</h1>
      <p className="mt-2 text-muted-foreground">{t("track.lede")}</p>
      <form action="/track" method="get" className="mt-5 space-y-3">
        <Label htmlFor="ref">{t("track.label")}</Label>
        <Input
          id="ref"
          name="ref"
          required
          autoCapitalize="characters"
          placeholder="CW-2026-000123"
          className="h-12 px-3 font-mono text-base md:text-base"
        />
        <Button type="submit" className="h-12 w-full text-base">
          {t("track.submit")}
        </Button>
      </form>
    </div>
  );
}
