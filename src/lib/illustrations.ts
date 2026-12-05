import sharp from "sharp";
import type { Category } from "@/lib/types";

function xml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function scene(category: Category, salt: number): string {
  const shift = (salt % 7) * 8;
  if (category === "waste") {
    return `
      <rect width="640" height="420" fill="#efe6d4"/>
      <rect y="250" width="640" height="170" fill="#d7c4a4"/>
      <rect x="${230 + shift}" y="150" width="150" height="170" rx="8" fill="#0e6b52"/>
      <rect x="${218 + shift}" y="132" width="174" height="28" rx="6" fill="#083d2e"/>
      <rect x="${248 + shift}" y="188" width="114" height="16" rx="4" fill="#f4f0e6" opacity="0.35"/>
      <ellipse cx="${250 + shift}" cy="128" rx="28" ry="22" fill="#c4622d"/>
      <ellipse cx="${300 + shift}" cy="112" rx="26" ry="20" fill="#e2b33c"/>
      <ellipse cx="${348 + shift}" cy="130" rx="24" ry="18" fill="#3d6f8f"/>
    `;
  }
  if (category === "dumping") {
    return `
      <rect width="640" height="420" fill="#e7efe2"/>
      <rect y="230" width="640" height="190" fill="#cbb892"/>
      <ellipse cx="${210 + shift}" cy="250" rx="54" ry="28" fill="#6b4a32"/>
      <ellipse cx="${280 + shift}" cy="236" rx="48" ry="26" fill="#c4622d"/>
      <ellipse cx="${350 + shift}" cy="258" rx="60" ry="30" fill="#3f6b4a"/>
      <ellipse cx="${410 + shift}" cy="242" rx="36" ry="22" fill="#245c8a"/>
      <ellipse cx="${250 + shift}" cy="268" rx="70" ry="16" fill="#000" opacity="0.08"/>
    `;
  }
  if (category === "drainage") {
    return `
      <rect width="640" height="420" fill="#e4eef2"/>
      <rect y="180" width="640" height="90" fill="#5c656b"/>
      <rect y="270" width="640" height="150" fill="#b7c3ad"/>
      <rect x="70" y="248" width="500" height="46" rx="8" fill="#6d5a3a"/>
      <path d="M70 270 C 160 250, 240 300, 340 268 S 500 250, 570 278" fill="none" stroke="#3d6f8f" stroke-width="16" stroke-linecap="round"/>
      <circle cx="${180 + shift}" cy="268" r="7" fill="#f4f0e6"/>
      <circle cx="${240 + shift}" cy="280" r="5" fill="#c4622d"/>
    `;
  }
  if (category === "pothole") {
    return `
      <rect width="640" height="420" fill="#d5d8dc"/>
      <rect y="150" width="640" height="200" fill="#3e444a"/>
      <rect y="238" width="640" height="12" fill="#e2b33c"/>
      <ellipse cx="${330 + shift}" cy="300" rx="92" ry="34" fill="#1b1e22"/>
      <ellipse cx="${318 + shift}" cy="292" rx="48" ry="14" fill="#5c5348"/>
    `;
  }
  if (category === "streetlight") {
    return `
      <rect width="640" height="420" fill="#243044"/>
      <rect y="300" width="640" height="120" fill="#1b2420"/>
      <rect x="${300 + shift}" y="120" width="14" height="190" fill="#d7d2c8"/>
      <path d="M${248 + shift} 120 h120 l-16 36 h-88 z" fill="#f4e7c5"/>
      <ellipse cx="${308 + shift}" cy="168" rx="70" ry="28" fill="#f4e7c5" opacity="0.35"/>
    `;
  }
  return `
    <rect width="640" height="420" fill="#e7e1d6"/>
    <rect x="80" y="150" width="140" height="120" fill="#d7cfc2"/>
    <rect x="230" y="150" width="140" height="120" fill="#cfc4b2"/>
    <rect x="380" y="150" width="140" height="120" fill="#b7aa98"/>
    <path d="M400 210 l50 20 l-20 40 l-50 -16 z" fill="#8d8172"/>
  `;
}

/** Small illustrated stand-in for a sample report. Not a photograph of a real place. */
export async function illustrationJpeg(input: {
  category: Category;
  label: string;
  caption: string;
  salt: number;
}): Promise<Buffer> {
  const caption = xml(input.caption.slice(0, 64));
  const label = xml(input.label);
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
      ${scene(input.category, input.salt)}
      <rect y="330" width="640" height="90" fill="#1c1915"/>
      <text x="24" y="368" fill="#f4f0e6" font-family="Inter, Noto Sans, sans-serif" font-size="26">${label}</text>
      <text x="24" y="398" fill="#d9cbb8" font-family="Inter, Noto Sans, sans-serif" font-size="16">${caption}</text>
    </svg>`;
  try {
    return await sharp(Buffer.from(svg)).resize(640, 420).jpeg({ quality: 68 }).toBuffer();
  } catch {
    return sharp({
      create: { width: 640, height: 420, channels: 3, background: "#0e6b52" },
    })
      .jpeg()
      .toBuffer();
  }
}
