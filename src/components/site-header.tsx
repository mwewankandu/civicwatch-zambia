"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const links = [
  { href: "/report", label: t("nav.report") },
  { href: "/dashboard", label: t("nav.dashboard") },
  { href: "/progress", label: t("nav.progress") },
  { href: "/track", label: t("nav.track") },
];

function active(pathname: string, href: string): boolean {
  if (href === "/track") return pathname.startsWith("/track");
  return pathname === href;
}

export function SiteHeader({ councilName }: { councilName: string }) {
  const pathname = usePathname();
  const staff = pathname.startsWith("/staff");
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex min-w-0 items-center gap-2">
            <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden className="shrink-0">
              <rect width="36" height="36" rx="10" fill="#0e6b52" />
              <path d="M18 7c4 5 7 8 7 12a7 7 0 1 1-14 0c0-4 3-7 7-12z" fill="#f4f0e6" />
              <circle cx="18" cy="19" r="2.4" fill="#b8612d" />
            </svg>
            <span className="min-w-0">
              <span className="block font-heading text-lg leading-none">{t("brand")}</span>
              <span className="block truncate text-xs text-muted-foreground">{councilName}</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 sm:flex" aria-label="Main">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-3 py-2 text-sm",
                  active(pathname, link.href) ? "bg-primary text-primary-foreground" : "hover:bg-muted",
                )}
                aria-current={active(pathname, link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/staff"
            className={cn(
              "rounded-full px-3 py-2 text-sm",
              staff ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted",
            )}
          >
            {staff ? t("nav.queue") : t("nav.staff")}
          </Link>
        </div>
      </header>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border bg-card sm:hidden"
        aria-label="Main"
      >
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex min-h-14 items-center justify-center px-1 text-center text-xs",
              active(pathname, link.href) ? "font-semibold text-primary" : "text-muted-foreground",
            )}
            aria-current={active(pathname, link.href) ? "page" : undefined}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
