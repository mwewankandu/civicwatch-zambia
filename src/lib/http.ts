import { NextResponse } from "next/server";
import { AppError } from "@/lib/errors";
import { t } from "@/lib/i18n";

/** Origin the visitor used, not the bind address (0.0.0.0 breaks the browser). */
export function publicOrigin(req: Request): string {
  const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || req.headers.get("host");
  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const proto = forwardedProto || "http";
  if (host) return `${proto}://${host}`;
  return new URL(req.url).origin;
}

export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const ip = forwarded.split(",")[0]?.trim().slice(0, 64);
    if (ip) return ip;
  }
  return "local";
}

export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  let originHost = "";
  try {
    originHost = new URL(origin).host;
  } catch {
    return false;
  }
  const forwarded = req.headers.get("x-forwarded-host");
  const host = (forwarded ? forwarded.split(",")[0]?.trim() : undefined) || req.headers.get("host");
  if (host && originHost === host) return true;
  try {
    return new URL(req.url).host === originHost;
  } catch {
    return false;
  }
}

export function jsonError(error: unknown): NextResponse {
  if (error instanceof AppError) {
    return NextResponse.json(
      { error: t(`errors.${error.code}`), code: error.code, field: error.field ?? null },
      { status: error.status },
    );
  }
  console.error(error);
  return NextResponse.json({ error: t("errors.unexpected"), code: "unexpected" }, { status: 500 });
}

export function sessionCookie(token: string) {
  return {
    name: "cw_session",
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === "production",
  };
}
