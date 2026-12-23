"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/categories", label: "Categories" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="mb-8 flex items-center gap-1 overflow-x-auto border-b pb-3">
      {items.map((i) => {
        const active = i.exact ? pathname === i.href : pathname.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} aria-current={active ? "page" : undefined} className={cn("shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors", active ? "bg-primary text-primary-foreground" : "hover:bg-secondary")}>
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
