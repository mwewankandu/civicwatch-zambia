import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionFromToken, type StaffSession } from "@/lib/auth";

export async function currentStaff(): Promise<StaffSession | null> {
  const jar = await cookies();
  return sessionFromToken(jar.get("cw_session")?.value);
}

export async function requireStaff(): Promise<StaffSession> {
  const staff = await currentStaff();
  if (!staff) redirect("/staff/login");
  return staff;
}
