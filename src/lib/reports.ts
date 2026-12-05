import fs from "fs";
import path from "path";
import { areaFor, inCity, isConstituency } from "@/lib/areas";
import { rateLimitMax, rateLimitWindowMs } from "@/lib/config";
import { getDb, uploadsDir } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { lusakaYear } from "@/lib/format";
import { normalizePhoto } from "@/lib/images";
import { sessionFromToken } from "@/lib/auth";
import { cleanText } from "@/lib/text";
import {
  cleanlinessCategories,
  isCategory,
  isReference,
  isStatus,
  normalizeReference,
  type Category,
  type PublicReport,
  type ReportEvent,
  type StaffReport,
  type Status,
} from "@/lib/types";

type ReportRow = {
  id: number;
  reference: string;
  category: Category;
  description: string;
  landmark: string;
  area: string;
  latitude: number;
  longitude: number;
  photo_file: string | null;
  reporter_name: string | null;
  reporter_phone: string | null;
  status: Status;
  rejection_reason: string | null;
  duplicate_of: string | null;
  is_demo: number;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
};

type EventRow = {
  status: Status;
  note: string | null;
  rejection_reason: string | null;
  duplicate_of: string | null;
  actor: string;
  created_at: string;
};

export type ReportFilters = {
  status?: Status;
  category?: Category;
  area?: string;
  focus?: "cleanup";
  queue?: "open" | "all";
};

export type NewReport = {
  category: string;
  description: string;
  landmark: string;
  latitude: string | number;
  longitude: string | number;
  reporterName?: string;
  reporterPhone?: string;
  faxNumber?: string;
  photo: Buffer | null;
  ip: string;
};

function photoUrl(file: string | null): string | null {
  return file ? `/uploads/${file}` : null;
}

function toPublic(row: ReportRow, events: ReportEvent[] = []): PublicReport {
  return {
    reference: row.reference,
    category: row.category,
    description: row.description,
    landmark: row.landmark,
    area: row.area,
    latitude: row.latitude,
    longitude: row.longitude,
    photoUrl: photoUrl(row.photo_file),
    status: row.status,
    rejectionReason: row.rejection_reason,
    duplicateOf: row.duplicate_of,
    isDemo: row.is_demo === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    resolvedAt: row.resolved_at,
    events,
  };
}

function toStaff(row: ReportRow, events: ReportEvent[] = []): StaffReport {
  return {
    ...toPublic(row, events),
    reporterName: row.reporter_name,
    reporterPhone: row.reporter_phone,
  };
}

function loadEvents(reportId: number): ReportEvent[] {
  const rows = getDb()
    .prepare(
      `SELECT status, note, rejection_reason, duplicate_of, actor, created_at
       FROM report_events WHERE report_id = ? ORDER BY id ASC`,
    )
    .all(reportId) as EventRow[];
  return rows.map((row) => ({
    status: row.status,
    note: row.note,
    rejectionReason: row.rejection_reason,
    duplicateOf: row.duplicate_of,
    actor: row.actor,
    createdAt: row.created_at,
  }));
}

function whereClause(filters: ReportFilters): { sql: string; params: string[] } {
  const where: string[] = [];
  const params: string[] = [];
  if (filters.queue === "open") {
    where.push("status NOT IN ('resolved', 'rejected')");
  }
  if (filters.status) {
    where.push("status = ?");
    params.push(filters.status);
  }
  if (filters.focus === "cleanup" && !filters.category) {
    where.push(`category IN (${cleanlinessCategories.map(() => "?").join(",")})`);
    params.push(...cleanlinessCategories);
  } else if (filters.category) {
    where.push("category = ?");
    params.push(filters.category);
  }
  if (filters.area) {
    where.push("area = ?");
    params.push(filters.area);
  }
  return { sql: where.length ? `WHERE ${where.join(" AND ")}` : "", params };
}

export function parseFilters(input: {
  status?: string;
  category?: string;
  area?: string;
  focus?: string;
  queue?: string;
}): ReportFilters {
  return {
    status: input.status && isStatus(input.status) ? input.status : undefined,
    category: input.category && isCategory(input.category) ? input.category : undefined,
    area: input.area && isConstituency(input.area) ? input.area : undefined,
    focus: input.focus === "cleanup" ? "cleanup" : undefined,
    queue: input.queue === "all" ? "all" : input.queue === "open" ? "open" : undefined,
  };
}

export function listPublicReports(filters: ReportFilters = {}): PublicReport[] {
  const { sql, params } = whereClause(filters);
  const rows = getDb()
    .prepare(`SELECT * FROM reports ${sql} ORDER BY created_at DESC, id DESC`)
    .all(...params) as ReportRow[];
  return rows.map((row) => toPublic(row));
}

export function listStaffReports(filters: ReportFilters): StaffReport[] {
  const { sql, params } = whereClause(filters);
  const rows = getDb()
    .prepare(
      `SELECT * FROM reports ${sql}
       ORDER BY
         CASE status
           WHEN 'received' THEN 0
           WHEN 'under_review' THEN 1
           WHEN 'assigned' THEN 2
           WHEN 'in_progress' THEN 3
           WHEN 'resolved' THEN 4
           ELSE 5
         END,
         CASE WHEN category IN ('waste', 'dumping', 'drainage') THEN 0 ELSE 1 END,
         created_at DESC`,
    )
    .all(...params) as ReportRow[];
  return rows.map((row) => toStaff(row));
}

export function countByStatus(filters: ReportFilters): Record<Status, number> {
  const counts: Record<Status, number> = {
    received: 0,
    under_review: 0,
    assigned: 0,
    in_progress: 0,
    resolved: 0,
    rejected: 0,
  };
  const { sql, params } = whereClause({ ...filters, status: undefined });
  const rows = getDb()
    .prepare(`SELECT status, COUNT(*) AS n FROM reports ${sql} GROUP BY status`)
    .all(...params) as { status: Status; n: number }[];
  for (const row of rows) counts[row.status] = row.n;
  return counts;
}

function getRow(reference: string): ReportRow | undefined {
  return getDb().prepare("SELECT * FROM reports WHERE reference = ?").get(reference) as
    | ReportRow
    | undefined;
}

export function getPublicReport(reference: string): PublicReport | null {
  const normalized = normalizeReference(reference);
  if (!isReference(normalized)) return null;
  const row = getRow(normalized);
  if (!row) return null;
  return toPublic(row, loadEvents(row.id));
}

export function getStaffReport(reference: string): StaffReport | null {
  const normalized = normalizeReference(reference);
  if (!isReference(normalized)) return null;
  const row = getRow(normalized);
  if (!row) return null;
  return toStaff(row, loadEvents(row.id));
}

function nextReference(year: number): string {
  const prefix = `CW-${year}-`;
  const row = getDb()
    .prepare("SELECT reference FROM reports WHERE reference LIKE ? ORDER BY reference DESC LIMIT 1")
    .get(`${prefix}%`) as { reference: string } | undefined;
  const current = row ? Number(row.reference.slice(prefix.length)) : 0;
  return `${prefix}${String(current + 1).padStart(6, "0")}`;
}

type InsertEvent = {
  status: Status;
  note: string | null;
  rejectionReason: string | null;
  duplicateOf: string | null;
  actor: string;
  createdAt: string;
};

export type InsertReportInput = {
  category: Category;
  description: string;
  landmark: string;
  area: string;
  latitude: number;
  longitude: number;
  photo: Buffer;
  reporterName: string | null;
  reporterPhone: string | null;
  status: Status;
  rejectionReason: string | null;
  duplicateOf: string | null;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  events: InsertEvent[];
  ip?: string;
};

export function insertReport(input: InsertReportInput): string {
  const db = getDb();
  const year = lusakaYear(new Date(input.createdAt));
  const run = db.transaction(() => {
    if (input.ip) {
      const since = new Date(Date.now() - rateLimitWindowMs()).toISOString();
      const recent = db
        .prepare("SELECT COUNT(*) AS n FROM submission_log WHERE ip = ? AND created_at >= ?")
        .get(input.ip, since) as { n: number };
      if (recent.n >= rateLimitMax()) throw new AppError("rate_limited", 429);
    }
    const reference = nextReference(year);
    const photoFile = `${reference.toLowerCase()}.jpg`;
    fs.writeFileSync(path.join(uploadsDir(), photoFile), input.photo);
    try {
      const info = db
        .prepare(
          `INSERT INTO reports (
            reference, category, description, landmark, area, latitude, longitude, photo_file,
            reporter_name, reporter_phone, status, rejection_reason, duplicate_of, is_demo,
            created_at, updated_at, resolved_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          reference,
          input.category,
          input.description,
          input.landmark,
          input.area,
          input.latitude,
          input.longitude,
          photoFile,
          input.reporterName,
          input.reporterPhone,
          input.status,
          input.rejectionReason,
          input.duplicateOf,
          input.isDemo ? 1 : 0,
          input.createdAt,
          input.updatedAt,
          input.resolvedAt,
        );
      const insertEvent = db.prepare(
        `INSERT INTO report_events (report_id, status, note, rejection_reason, duplicate_of, actor, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      );
      for (const event of input.events) {
        insertEvent.run(
          info.lastInsertRowid,
          event.status,
          event.note,
          event.rejectionReason,
          event.duplicateOf,
          event.actor,
          event.createdAt,
        );
      }
      if (input.ip) {
        db.prepare("INSERT INTO submission_log (ip, created_at) VALUES (?, ?)").run(
          input.ip,
          input.createdAt,
        );
      }
      return reference;
    } catch (error) {
      fs.rmSync(path.join(uploadsDir(), photoFile), { force: true });
      throw error;
    }
  });
  return run();
}

export async function submitPublicReport(input: NewReport): Promise<{ reference: string }> {
  if (input.faxNumber && input.faxNumber.trim()) throw new AppError("honeypot", 400);
  if (!isCategory(input.category)) throw new AppError("category", 400, "category");
  const description = cleanText(input.description || "");
  if (description.length < 10 || description.length > 800) {
    throw new AppError("description", 400, "description");
  }
  const landmark = cleanText(input.landmark || "");
  if (landmark.length < 3 || landmark.length > 160) {
    throw new AppError("landmark", 400, "landmark");
  }
  const latitude = Number(input.latitude);
  const longitude = Number(input.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new AppError("location", 400, "location");
  }
  if (!inCity(latitude, longitude)) throw new AppError("outside_area", 400, "location");
  let reporterName: string | null = null;
  if (input.reporterName && input.reporterName.trim()) {
    reporterName = cleanText(input.reporterName);
    if (reporterName.length > 80) throw new AppError("name", 400, "name");
  }
  let reporterPhone: string | null = null;
  if (input.reporterPhone && input.reporterPhone.trim()) {
    reporterPhone = input.reporterPhone.replace(/[\s-]/g, "");
    if (!/^(\+260|0)\d{9}$/.test(reporterPhone)) throw new AppError("phone", 400, "phone");
  }
  if (!input.photo || input.photo.length === 0) throw new AppError("photo_required", 400, "photo");
  const photo = await normalizePhoto(input.photo);
  const now = new Date().toISOString();
  const reference = insertReport({
    category: input.category,
    description,
    landmark,
    area: areaFor(latitude, longitude),
    latitude,
    longitude,
    photo,
    reporterName,
    reporterPhone,
    status: "received",
    rejectionReason: null,
    duplicateOf: null,
    isDemo: false,
    createdAt: now,
    updatedAt: now,
    resolvedAt: null,
    ip: input.ip || "local",
    events: [
      {
        status: "received",
        note: null,
        rejectionReason: null,
        duplicateOf: null,
        actor: "resident",
        createdAt: now,
      },
    ],
  });
  return { reference };
}

export type StaffUpdate = {
  status?: string;
  note?: string;
  rejectionReason?: string;
  duplicateOf?: string;
};

export function staffUpdate(
  token: string | undefined,
  reference: string,
  input: StaffUpdate,
): StaffReport {
  const session = sessionFromToken(token);
  if (!session) throw new AppError("unauthorized", 401);
  const normalized = normalizeReference(reference);
  const row = isReference(normalized) ? getRow(normalized) : undefined;
  if (!row) throw new AppError("not_found", 404);

  const status = input.status ? input.status : row.status;
  if (!isStatus(status)) throw new AppError("bad_status", 400, "status");
  const note = cleanText(input.note || "");
  if (note.length > 500) throw new AppError("note", 400, "note");
  let rejectionReason = cleanText(input.rejectionReason || "");
  if (status === "rejected") {
    if (rejectionReason.length < 8) throw new AppError("rejection_reason", 400, "rejection_reason");
  } else {
    rejectionReason = "";
  }
  const duplicateRaw = cleanText(input.duplicateOf || "");
  const duplicateOf = duplicateRaw ? normalizeReference(duplicateRaw) : "";
  if (duplicateOf) {
    if (!isReference(duplicateOf) || !getRow(duplicateOf)) {
      throw new AppError("duplicate_invalid", 400, "duplicate_of");
    }
    if (duplicateOf === row.reference) throw new AppError("duplicate_self", 400, "duplicate_of");
  }

  const statusChanged = status !== row.status;
  const reasonChanged = (rejectionReason || null) !== row.rejection_reason;
  const duplicateChanged = Boolean(duplicateOf) && duplicateOf !== row.duplicate_of;
  if (!statusChanged && !reasonChanged && !note && !duplicateChanged) {
    throw new AppError("nothing_to_update", 400);
  }

  const now = new Date().toISOString();
  let resolvedAt = row.resolved_at;
  if (status === "resolved" && row.status !== "resolved") resolvedAt = now;
  if (status !== "resolved") resolvedAt = null;
  const nextDuplicate = duplicateOf || row.duplicate_of;

  const db = getDb();
  const run = db.transaction(() => {
    db.prepare(
      `UPDATE reports
       SET status = ?, rejection_reason = ?, duplicate_of = ?, updated_at = ?, resolved_at = ?
       WHERE id = ?`,
    ).run(status, rejectionReason || null, nextDuplicate, now, resolvedAt, row.id);
    db.prepare(
      `INSERT INTO report_events (report_id, status, note, rejection_reason, duplicate_of, actor, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      row.id,
      status,
      note || null,
      rejectionReason || null,
      duplicateOf || null,
      session.displayName,
      now,
    );
  });
  run();
  const updated = getStaffReport(row.reference);
  if (!updated) throw new AppError("not_found", 404);
  return updated;
}
