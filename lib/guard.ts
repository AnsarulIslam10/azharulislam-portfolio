import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

/** For pages/layouts: redirects to login when not an admin. */
export async function requireAdmin() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/admin/login");
  return session;
}

/** For actions/route handlers: returns the session or null. */
export async function getAdminSession() {
  const session = await auth();
  return session?.user?.role === "ADMIN" ? session : null;
}
