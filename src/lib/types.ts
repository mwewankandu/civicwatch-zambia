/** Clean-up categories come first. Keep this order in the form and filters. */
export const categories = [
  "waste",
  "dumping",
  "drainage",
  "pothole",
  "streetlight",
  "other",
] as const;

export const cleanlinessCategories = ["waste", "dumping", "drainage"] as const;

export const statuses = [
  "received",
  "under_review",
  "assigned",
  "in_progress",
  "resolved",
  "rejected",
] as const;

export type Category = (typeof categories)[number];
export type CleanlinessCategory = (typeof cleanlinessCategories)[number];
export type Status = (typeof statuses)[number];

export type ReportEvent = {
  status: Status;
  note: string | null;
  rejectionReason: string | null;
  duplicateOf: string | null;
  actor: string;
  createdAt: string;
};

export type PublicReport = {
  reference: string;
  category: Category;
  description: string;
  landmark: string;
  area: string;
  latitude: number;
  longitude: number;
  photoUrl: string | null;
  status: Status;
  rejectionReason: string | null;
  duplicateOf: string | null;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  events: ReportEvent[];
};

export type StaffReport = PublicReport & {
  reporterName: string | null;
  reporterPhone: string | null;
};

export function isCategory(value: string): value is Category {
  return (categories as readonly string[]).includes(value);
}

export function isStatus(value: string): value is Status {
  return (statuses as readonly string[]).includes(value);
}

export function isCleanliness(category: Category): boolean {
  return (cleanlinessCategories as readonly string[]).includes(category);
}

export function isReference(value: string): boolean {
  return /^CW-\d{4}-\d{6}$/.test(value);
}

export function normalizeReference(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}
