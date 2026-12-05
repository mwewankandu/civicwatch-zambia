import { NextResponse } from "next/server";
import { AppError } from "@/lib/errors";
import { clientIp, jsonError, publicOrigin } from "@/lib/http";
import { submitPublicReport } from "@/lib/reports";
import { ready } from "@/lib/seed";

export async function POST(req: Request) {
  await ready();
  let html = false;
  try {
    const form = await req.formData();
    html = form.get("response") === "html";
    const file = form.get("photo");
    let photo: Buffer | null = null;
    if (file instanceof File && file.size > 0) {
      if (file.size > 8 * 1024 * 1024) throw new AppError("photo_large", 400, "photo");
      photo = Buffer.from(await file.arrayBuffer());
    }
    const result = await submitPublicReport({
      category: String(form.get("category") ?? ""),
      description: String(form.get("description") ?? ""),
      landmark: String(form.get("landmark") ?? ""),
      latitude: String(form.get("latitude") ?? ""),
      longitude: String(form.get("longitude") ?? ""),
      reporterName: String(form.get("reporter_name") ?? ""),
      reporterPhone: String(form.get("reporter_phone") ?? ""),
      faxNumber: String(form.get("fax_number") ?? ""),
      photo,
      ip: clientIp(req),
    });
    if (html) {
      return NextResponse.redirect(
        new URL(`/report/sent?ref=${result.reference}`, publicOrigin(req)),
        303,
      );
    }
    return NextResponse.json({ reference: result.reference });
  } catch (error) {
    if (html && error instanceof AppError) {
      const url = new URL("/report", publicOrigin(req));
      url.searchParams.set("error", error.code);
      return NextResponse.redirect(url, 303);
    }
    return jsonError(error);
  }
}
