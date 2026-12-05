import fs from "fs";
import path from "path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { areaFor, constituencies, demoPoint, inCity } from "@/lib/areas";
import { demoAccount } from "@/lib/demo-account";
import { ensureStaffUser, login } from "@/lib/auth";
import { closeDb, uploadsDir } from "@/lib/db";
import { lusakaYear } from "@/lib/format";
import { t } from "@/lib/i18n";
import {
  getPublicReport,
  getStaffReport,
  listPublicReports,
  staffUpdate,
  submitPublicReport,
} from "@/lib/reports";
import { resetPrepared, seedDemo } from "@/lib/seed";
import { seedPlan } from "@/lib/seed-data";
import { leadershipSummary } from "@/lib/summary";
import { cleanlinessCategories } from "@/lib/types";
import { POST as createReport } from "@/app/api/reports/route";
import { POST as staffPost } from "@/app/api/staff/reports/[reference]/route";

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

function resetFiles() {
  closeDb();
  resetPrepared();
  const dbFile = process.env.CIVICWATCH_DB!;
  for (const suffix of ["", "-wal", "-shm"]) fs.rmSync(dbFile + suffix, { force: true });
  fs.rmSync(process.env.CIVICWATCH_UPLOADS!, { recursive: true, force: true });
  fs.mkdirSync(process.env.CIVICWATCH_UPLOADS!, { recursive: true });
}

beforeEach(resetFiles);
afterEach(resetFiles);

function baseReport(over: Partial<Parameters<typeof submitPublicReport>[0]> = {}) {
  return {
    category: "dumping",
    description: "Sacks of waste dumped beside the road near the market entrance.",
    landmark: "Near Kanyama market, Los Angeles Road",
    latitude: -15.462,
    longitude: 28.247,
    reporterName: "Mwansa",
    reporterPhone: "0971000099",
    photo: png,
    ip: "203.0.113.20",
    ...over,
  };
}

describe("Lusaka areas and copy", () => {
  it("keeps English as the fallback for Bemba and Nyanja", () => {
    expect(t("brand", undefined, "bem")).toBe("CivicWatch");
    expect(t("brand", undefined, "ny")).toBe("CivicWatch");
    expect(t("category.dumping")).toBe("Illegal dumping");
    expect(t("status.received")).toBe("Received");
  });

  it("files a pin under the nearest Lusaka constituency", () => {
    for (const area of constituencies) {
      expect(areaFor(area.lat, area.lng)).toBe(area.name);
      expect(inCity(area.lat, area.lng)).toBe(true);
    }
    expect(inCity(0, 0)).toBe(false);
    seedPlan.forEach((item, index) => {
      const point = demoPoint(item.area, index + 1);
      expect(areaFor(point.lat, point.lng)).toBe(item.area);
      expect(inCity(point.lat, point.lng)).toBe(true);
    });
    expect(seedPlan.some((item) => item.landmark.includes("Kabulonga"))).toBe(true);
    expect(seedPlan.some((item) => item.category === "dumping")).toBe(true);
  });
});

describe("resident report through staff update", () => {
  it("gives a reference, hides the phone, and shows the staff update", async () => {
    const created = await submitPublicReport(baseReport());
    expect(created.reference).toBe(`CW-${lusakaYear()}-000001`);

    const listed = listPublicReports();
    expect(listed.map((report) => report.reference)).toContain(created.reference);
    expect(listed[0].area).toBe("Kanyama");
    expect(listed[0].category).toBe("dumping");
    expect(listed[0].isDemo).toBe(false);

    const pub = getPublicReport(created.reference)!;
    expect(JSON.stringify(pub)).not.toContain("0971000099");
    expect(JSON.stringify(pub)).not.toContain("Mwansa");
    expect(pub.status).toBe("received");
    expect(pub.events).toHaveLength(1);
    expect(pub.photoUrl).toBe(`/uploads/${created.reference.toLowerCase()}.jpg`);
    expect(fs.existsSync(path.join(uploadsDir(), `${created.reference.toLowerCase()}.jpg`))).toBe(true);

    const staffView = getStaffReport(created.reference)!;
    expect(staffView.reporterPhone).toBe("0971000099");
    expect(staffView.reporterName).toBe("Mwansa");

    expect(() => staffUpdate(undefined, created.reference, { status: "in_progress", note: "On the way" })).toThrow(
      expect.objectContaining({ code: "unauthorized" }),
    );

    ensureStaffUser();
    const session = login(demoAccount.username, demoAccount.password);
    expect(session).not.toBeNull();
    expect(login("desk", "nope")).toBeNull();

    const updated = staffUpdate(session!.token, created.reference, {
      status: "in_progress",
      note: "Waste team will clear this dump tomorrow morning.",
    });
    expect(updated.status).toBe("in_progress");

    const seen = getPublicReport(created.reference)!;
    expect(seen.status).toBe("in_progress");
    expect(seen.events.map((event) => event.status)).toEqual(["received", "in_progress"]);
    expect(seen.events[1].note).toBe("Waste team will clear this dump tomorrow morning.");
    expect(seen.events[1].actor).toBe("Council desk");

    expect(() =>
      staffUpdate(session!.token, created.reference, { status: "rejected", rejectionReason: "no" }),
    ).toThrow(expect.objectContaining({ code: "rejection_reason" }));

    const second = await submitPublicReport(
      baseReport({
        ip: "203.0.113.21",
        description: "The same sacks are still dumped beside the market entrance.",
        reporterPhone: "",
        reporterName: "",
      }),
    );
    staffUpdate(session!.token, second.reference, {
      duplicateOf: created.reference,
      status: "rejected",
      rejectionReason: "This is the same dump already reported.",
    });
    const duplicate = getPublicReport(second.reference)!;
    expect(duplicate.duplicateOf).toBe(created.reference);
    expect(duplicate.status).toBe("rejected");
    expect(duplicate.rejectionReason).toContain("same dump");

    const resolved = staffUpdate(session!.token, created.reference, {
      status: "resolved",
      note: "Dump removed and the verge swept.",
    });
    expect(resolved.resolvedAt).toBeTruthy();
    expect(getPublicReport(created.reference)!.status).toBe("resolved");
  });

  it("rejects bad photos, places outside Lusaka, and repeated submits", async () => {
    await expect(submitPublicReport(baseReport({ photo: Buffer.from("hello") }))).rejects.toMatchObject({
      code: "photo_type",
    });
    await expect(submitPublicReport(baseReport({ photo: Buffer.alloc(8 * 1024 * 1024 + 1) }))).rejects.toMatchObject({
      code: "photo_large",
    });
    await expect(submitPublicReport(baseReport({ photo: null }))).rejects.toMatchObject({
      code: "photo_required",
    });
    await expect(submitPublicReport(baseReport({ latitude: 0, longitude: 0 }))).rejects.toMatchObject({
      code: "outside_area",
    });
    await expect(submitPublicReport(baseReport({ category: "not-a-thing" }))).rejects.toMatchObject({
      code: "category",
    });
    await expect(submitPublicReport(baseReport({ description: "too short" }))).rejects.toMatchObject({
      code: "description",
    });
    await expect(submitPublicReport(baseReport({ reporterPhone: "123" }))).rejects.toMatchObject({
      code: "phone",
    });
    await expect(submitPublicReport(baseReport({ faxNumber: "bot" }))).rejects.toMatchObject({
      code: "honeypot",
    });

    for (let i = 0; i < 3; i += 1) {
      await submitPublicReport(baseReport({ ip: "203.0.113.50", description: `Dump number ${i} beside the market road.` }));
    }
    await expect(
      submitPublicReport(baseReport({ ip: "203.0.113.50", description: "One dump too many beside the market road." })),
    ).rejects.toMatchObject({ code: "rate_limited" });
    await expect(submitPublicReport(baseReport({ ip: "203.0.113.51" }))).resolves.toMatchObject({
      reference: expect.stringMatching(/^CW-\d{4}-\d{6}$/),
    });
  });

  it("accepts a photo through the public route and blocks a status change without a session", async () => {
    const form = new FormData();
    form.set("category", "waste");
    form.set("description", "The communal bin at the market entrance is overflowing into the path.");
    form.set("landmark", "Kanyama market entrance");
    form.set("latitude", "-15.462");
    form.set("longitude", "28.247");
    form.set("reporter_phone", "0971000088");
    form.set("photo", new File([png], "bin.png", { type: "image/png" }));
    const response = await createReport(
      new Request("http://127.0.0.1:4721/api/reports", {
        method: "POST",
        body: form,
        headers: { "x-forwarded-for": "203.0.113.77" },
      }),
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as { reference: string };
    expect(body.reference).toMatch(/^CW-\d{4}-\d{6}$/);
    expect(JSON.stringify(getPublicReport(body.reference))).not.toContain("0971000088");

    const denied = await staffPost(
      new Request(`http://127.0.0.1:4721/api/staff/reports/${body.reference}`, {
        method: "POST",
        body: new FormData(),
      }),
      { params: Promise.resolve({ reference: body.reference }) },
    );
    expect(denied.status).toBe(303);
    expect(denied.headers.get("location")).toContain("/staff/login");
    expect(getPublicReport(body.reference)!.status).toBe("received");
  });
});

describe("clean-up progress for a briefing", () => {
  it("summarises sample reports by constituency, category and time to resolve", async () => {
    await seedDemo();
    const summary = leadershipSummary();
    expect(summary.includesDemo).toBe(true);
    expect(summary.byArea).toHaveLength(constituencies.length);
    for (const area of constituencies) {
      expect(summary.byArea.find((row) => row.area === area.name)?.total).toBeGreaterThan(0);
    }
    for (const category of cleanlinessCategories) {
      expect(summary.byCategory.find((row) => row.category === category)!.total).toBeGreaterThan(0);
    }
    expect(summary.resolved).toBeGreaterThan(0);
    expect(summary.averageDays).toBeGreaterThan(0);
    expect(summary.averageDays).toBeLessThan(30);
    expect(summary.hotspots[0].area).toBe("Kanyama");
    expect(summary.hotspots[0].cleanlinessOpen).toBeGreaterThan(summary.hotspots[1].cleanlinessOpen);

    const expected = new Map<string, number>();
    for (const item of seedPlan) {
      const open =
        item.status !== "resolved" &&
        item.status !== "rejected" &&
        (cleanlinessCategories as readonly string[]).includes(item.category);
      if (open) expected.set(item.area, (expected.get(item.area) ?? 0) + 1);
    }
    for (const area of summary.byArea) {
      expect(area.cleanlinessOpen).toBe(expected.get(area.area) ?? 0);
    }

    const session = login(demoAccount.username, demoAccount.password);
    expect(session?.token).toBeTruthy();
    const fresh = await submitPublicReport(baseReport({ ip: "203.0.113.90" }));
    const after = leadershipSummary();
    expect(after.cleanlinessOpen).toBe(summary.cleanlinessOpen + 1);
    expect(getPublicReport(fresh.reference)?.isDemo).toBe(false);
  }, 60_000);
});
