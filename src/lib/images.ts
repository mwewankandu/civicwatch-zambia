import sharp from "sharp";
import { AppError } from "@/lib/errors";

const MAX_BYTES = 8 * 1024 * 1024;

function hasAllowedMagic(buf: Buffer): boolean {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return true;
  }
  if (
    buf.length >= 12 &&
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    return true;
  }
  return false;
}

/**
 * Check type and size, then re-encode to a modest JPEG.
 * Rotation is applied and camera metadata (including GPS) is dropped.
 * The location the resident pinned is stored separately, on purpose.
 */
export async function normalizePhoto(input: Buffer): Promise<Buffer> {
  if (input.length > MAX_BYTES) throw new AppError("photo_large", 400, "photo");
  if (!hasAllowedMagic(input)) throw new AppError("photo_type", 400, "photo");
  try {
    const meta = await sharp(input, { failOn: "error", limitInputPixels: 24_000_000 }).metadata();
    if (!meta.format || !["jpeg", "png", "webp"].includes(meta.format)) {
      throw new AppError("photo_type", 400, "photo");
    }
    return await sharp(input, { failOn: "error", limitInputPixels: 24_000_000 })
      .rotate()
      .resize({ width: 1280, height: 1280, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 72 })
      .toBuffer();
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("photo_invalid", 400, "photo");
  }
}
