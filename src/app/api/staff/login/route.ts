import { NextResponse } from "next/server";
import { login } from "@/lib/auth";
import { publicOrigin, sameOrigin, sessionCookie } from "@/lib/http";
import { ready } from "@/lib/seed";

export async function POST(req: Request) {
  await ready();
  if (!sameOrigin(req)) return new NextResponse("Bad origin", { status: 403 });
  const form = await req.formData();
  const session = login(String(form.get("username") ?? ""), String(form.get("password") ?? ""));
  const origin = publicOrigin(req);
  if (!session) {
    return NextResponse.redirect(new URL("/staff/login?error=1", origin), 303);
  }
  const response = NextResponse.redirect(new URL("/staff", origin), 303);
  response.cookies.set(sessionCookie(session.token));
  return response;
}
