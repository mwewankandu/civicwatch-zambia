import { NextResponse } from "next/server";
import { readCookie } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { publicOrigin, sameOrigin } from "@/lib/http";
import { staffUpdate } from "@/lib/reports";
import { ready } from "@/lib/seed";
import { normalizeReference } from "@/lib/types";

export async function POST(
  req: Request,
  context: { params: Promise<{ reference: string }> },
) {
  await ready();
  const { reference } = await context.params;
  const ref = normalizeReference(reference);
  if (!sameOrigin(req)) return new NextResponse("Bad origin", { status: 403 });
  const token = readCookie(req.headers.get("cookie"), "cw_session");
  try {
    const form = await req.formData();
    staffUpdate(token, ref, {
      status: String(form.get("status") ?? ""),
      note: String(form.get("note") ?? ""),
      rejectionReason: String(form.get("rejection_reason") ?? ""),
      duplicateOf: String(form.get("duplicate_of") ?? ""),
    });
    return NextResponse.redirect(new URL(`/staff/reports/${ref}?saved=1`, publicOrigin(req)), 303);
  } catch (error) {
    const code = error instanceof AppError ? error.code : "unexpected";
    const status = error instanceof AppError ? error.status : 500;
    if (status === 401) {
      return NextResponse.redirect(new URL("/staff/login", publicOrigin(req)), 303);
    }
    if (!(error instanceof AppError)) console.error(error);
    return NextResponse.redirect(
      new URL(`/staff/reports/${ref}?error=${code}`, publicOrigin(req)),
      303,
    );
  }
}
