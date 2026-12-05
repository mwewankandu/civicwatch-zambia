import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { config } from "@/lib/config";
import { t } from "@/lib/i18n";
import { ready } from "@/lib/seed";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "CivicWatch Zambia",
    template: "%s · CivicWatch",
  },
  description:
    "Report overflowing bins, illegal dumping, blocked drains, potholes and broken streetlights to Lusaka City Council.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0e6b52",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Pages also await ready(). Next renders the layout and the page together,
  // so a page that only relied on this call could read an empty database.
  await ready();
  return (
    <html lang="en">
      <body className="antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2"
        >
          {t("nav.skip")}
        </a>
        <SiteHeader councilName={config.councilName} />
        <div className="mx-auto w-full max-w-5xl px-4 pt-4 pb-24 sm:pb-10">
          <main id="content">{children}</main>
          <SiteFooter councilName={config.councilName} />
        </div>
      </body>
    </html>
  );
}
