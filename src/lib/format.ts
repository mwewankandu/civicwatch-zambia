import { t } from "@/lib/i18n";

export function lusakaYear(date = new Date()): number {
  return Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lusaka",
      year: "numeric",
    }).format(date),
  );
}

export function formatWhen(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lusaka",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatRelative(iso: string, now = Date.now()): string {
  const minutes = Math.round((now - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return t("time.justNow");
  if (minutes < 60) {
    return t(minutes === 1 ? "time.minute" : "time.minutes", { count: minutes });
  }
  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    return t(hours === 1 ? "time.hour" : "time.hours", { count: hours });
  }
  const days = Math.round(hours / 24);
  if (days < 14) {
    return t(days === 1 ? "time.day" : "time.days", { count: days });
  }
  return formatWhen(iso);
}

export function formatDurationDays(days: number | null): string {
  if (days == null || Number.isNaN(days)) return t("progress.notEnough");
  if (days < 1) return t("progress.underADay");
  const rounded = Math.round(days * 10) / 10;
  const count = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return t(rounded === 1 ? "progress.day" : "progress.days", { count });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.max(1, Math.round(kb))} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}
