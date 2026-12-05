import { en } from "@/lib/i18n/en";

/**
 * Locale catalog.
 * English is complete. `bem` (Bemba) and `ny` (Nyanja) are reserved:
 * add a translated catalog and the lookup falls back to English for any
 * missing key, so a partial translation is safe.
 *
 * Plural wording for "1 day" / "2 days" currently lives in format.ts and
 * is English-only. A later translation pass should replace that helper.
 */
export type LocaleId = "en" | "bem" | "ny";

const catalogs: Record<LocaleId, unknown> = {
  en,
  bem: {},
  ny: {},
};

function lookup(catalog: unknown, path: string): string | undefined {
  const value = path.split(".").reduce<unknown>((node, key) => {
    if (node && typeof node === "object" && key in (node as object)) {
      return (node as Record<string, unknown>)[key];
    }
    return undefined;
  }, catalog);
  return typeof value === "string" ? value : undefined;
}

export function t(
  path: string,
  vars?: Record<string, string | number>,
  locale: LocaleId = "en",
): string {
  const template = lookup(catalogs[locale], path) ?? lookup(catalogs.en, path) ?? path;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] === undefined ? `{${key}}` : String(vars[key]),
  );
}
