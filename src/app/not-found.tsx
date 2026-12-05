import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-heading text-3xl">{t("notFound.title")}</h1>
      <p className="mt-2 text-muted-foreground">{t("notFound.body")}</p>
      <Link href="/" className={cn(buttonVariants(), "mt-4 inline-flex h-12")}>
        {t("notFound.home")}
      </Link>
    </div>
  );
}
