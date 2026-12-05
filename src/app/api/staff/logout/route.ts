import { NextResponse } from "next/server";
import { logout, readCookie } from "@/lib/auth";
import { publicOrigin, sameOrigin } from "@/lib/http";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return new NextResponse("Bad origin", { status: 403 });
  logout(readCookie(req.headers.get("cookie"), "cw_session"));
  const response = NextResponse.redirect(new URL("/staff/login", publicOrigin(req)), 303);
  response.cookies.set({
    name: "cw_session",
    value: "",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
