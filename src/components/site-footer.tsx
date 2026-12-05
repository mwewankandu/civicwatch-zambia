import { t } from "@/lib/i18n";

export function SiteFooter({ councilName }: { councilName: string }) {
  return (
    <footer className="mt-10 space-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
      <p>{t("footer.privacy")}</p>
      <p>{t("footer.emergency")}</p>
      <p>{t("footer.pilot", { council: councilName })}</p>
    </footer>
  );
}
