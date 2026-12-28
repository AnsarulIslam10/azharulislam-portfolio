"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { UserMenu } from "@/components/site/user-menu";

type SessionUser = { name?: string | null; email?: string | null; role?: string } | null;

export function AuthMenu() {
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | undefined>(undefined);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/auth/session", { cache: "no-store", signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => setUser(s?.user ?? null))
      .catch((e) => {
        if (e.name !== "AbortError") setUser(null);
      });
    return () => ctrl.abort();
  }, [pathname]);

  if (user === undefined) return <div className="h-10 w-10 shrink-0 rounded-full bg-secondary" aria-hidden />;
  return <UserMenu isAdmin={user?.role === "ADMIN"} name={user?.name ?? user?.email ?? ""} />;
}