import fs from "fs";
import path from "path";
import Database from "better-sqlite3";

let database: Database.Database | null = null;

export function databaseFile(): string {
  return process.env.CIVICWATCH_DB || path.join(process.cwd(), "data", "civicwatch.sqlite");
}

export function uploadsDir(): string {
  return process.env.CIVICWATCH_UPLOADS || path.join(process.cwd(), "data", "uploads");
}

export function getDb(): Database.Database {
  if (database) return database;
  fs.mkdirSync(path.dirname(databaseFile()), { recursive: true });
  fs.mkdirSync(uploadsDir(), { recursive: true });
  const db = new Database(databaseFile());
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 3000");
  db.exec(`
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY,
      reference TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      landmark TEXT NOT NULL,
      area TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      photo_file TEXT,
      reporter_name TEXT,
      reporter_phone TEXT,
      status TEXT NOT NULL,
      rejection_reason TEXT,
      duplicate_of TEXT,
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      resolved_at TEXT
    );

    CREATE TABLE IF NOT EXISTS report_events (
      id INTEGER PRIMARY KEY,
      report_id INTEGER NOT NULL REFERENCES reports(id),
      status TEXT NOT NULL,
      note TEXT,
      rejection_reason TEXT,
      duplicate_of TEXT,
      actor TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS staff_users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES staff_users(id),
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS submission_log (
      id INTEGER PRIMARY KEY,
      ip TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
    CREATE INDEX IF NOT EXISTS idx_reports_category ON reports(category);
    CREATE INDEX IF NOT EXISTS idx_reports_area ON reports(area);
    CREATE INDEX IF NOT EXISTS idx_reports_created ON reports(created_at);
    CREATE INDEX IF NOT EXISTS idx_events_report ON report_events(report_id);
    CREATE INDEX IF NOT EXISTS idx_submission_ip ON submission_log(ip, created_at);
  `);
  database = db;
  return db;
}

export function closeDb(): void {
  if (database) {
    database.close();
    database = null;
  }
}
