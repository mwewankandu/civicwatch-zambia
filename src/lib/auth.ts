import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { demoAccount } from "@/lib/demo-account";
import { getDb } from "@/lib/db";

export type StaffSession = {
  token: string;
  username: string;
  displayName: string;
};

const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 32).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const actual = scryptSync(password, salt, 32);
  const expected = Buffer.from(hash, "hex");
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export function ensureStaffUser(): void {
  const db = getDb();
  const existing = db.prepare("SELECT COUNT(*) AS n FROM staff_users").get() as { n: number };
  if (existing.n > 0) return;
  db.prepare(
    "INSERT INTO staff_users (username, password_hash, display_name) VALUES (?, ?, ?)",
  ).run(demoAccount.username, hashPassword(demoAccount.password), demoAccount.displayName);
}

export function login(username: string, password: string): StaffSession | null {
  const db = getDb();
  const user = db
    .prepare("SELECT id, username, password_hash, display_name FROM staff_users WHERE username = ?")
    .get(username.trim()) as
    | { id: number; username: string; password_hash: string; display_name: string }
    | undefined;
  if (!user || !verifyPassword(password, user.password_hash)) return null;
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_MS).toISOString();
  db.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(
    token,
    user.id,
    expires,
  );
  return { token, username: user.username, displayName: user.display_name };
}

export function logout(token: string | undefined): void {
  if (!token) return;
  getDb().prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

export function sessionFromToken(token: string | undefined): StaffSession | null {
  if (!token) return null;
  const db = getDb();
  const row = db
    .prepare(
      `SELECT sessions.token, sessions.expires_at, staff_users.username, staff_users.display_name
       FROM sessions JOIN staff_users ON staff_users.id = sessions.user_id
       WHERE sessions.token = ?`,
    )
    .get(token) as
    | { token: string; expires_at: string; username: string; display_name: string }
    | undefined;
  if (!row) return null;
  if (row.expires_at < new Date().toISOString()) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }
  return { token: row.token, username: row.username, displayName: row.display_name };
}

export function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}
