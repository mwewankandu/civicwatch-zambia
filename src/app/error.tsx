"use client";

import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-heading text-3xl">{t("errors.unexpected")}</h1>
      <Button type="button" className="mt-4 h-12" onClick={reset}>
        {t("errors.tryAgain")}
      </Button>
    </div>
  );
}
