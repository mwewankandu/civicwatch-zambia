import fs from "fs";
import path from "path";
import { uploadsDir } from "@/lib/db";

export async function GET(
  _req: Request,
  context: { params: Promise<{ name: string }> },
) {
  const { name } = await context.params;
  if (!/^cw-\d{4}-\d{6}\.jpg$/.test(name)) {
    return new Response("Not found", { status: 404 });
  }
  const root = path.resolve(uploadsDir());
  const file = path.resolve(root, name);
  if (!file.startsWith(`${root}${path.sep}`)) return new Response("Not found", { status: 404 });
  if (!fs.existsSync(file)) return new Response("Not found", { status: 404 });
  const body = fs.readFileSync(file);
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
