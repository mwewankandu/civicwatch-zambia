import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { demoAccount } from "@/lib/demo-account";
import { t } from "@/lib/i18n";
import { ready } from "@/lib/seed";
import { currentStaff } from "@/lib/session";

export const metadata: Metadata = { title: "Staff sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await ready();
  const staff = await currentStaff();
  if (staff) redirect("/staff");
  const params = await searchParams;
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="font-heading text-3xl">{t("staff.loginTitle")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("staff.loginLede")}</p>
      {params.error ? (
        <p role="alert" className="mt-4 rounded-xl bg-rose-100 px-3 py-3 text-sm text-rose-950">
          {t("staff.badLogin")}
        </p>
      ) : null}
      <form action="/api/staff/login" method="post" className="mt-5 space-y-3">
        <div className="space-y-1">
          <Label htmlFor="username">{t("staff.username")}</Label>
          <Input id="username" name="username" autoComplete="username" required className="h-12 px-3 text-base md:text-base" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="password">{t("staff.password")}</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="h-12 px-3 text-base md:text-base"
          />
        </div>
        <Button type="submit" className="h-12 w-full text-base">
          {t("staff.signIn")}
        </Button>
      </form>
      {process.env.NODE_ENV !== "production" ? (
        <p className="mt-4 text-sm text-muted-foreground">
          {t("staff.demoHint", { username: demoAccount.username, password: demoAccount.password })}
        </p>
      ) : null}
    </div>
  );
}
