"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/categories", label: "Explore" },
  { href: "/about", label: "About" },
];

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="hidden shrink-0 items-center md:flex">
      {NAV_ITEMS.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn("relative rounded-full px-4 py-2 text-sm font-medium transition-colors", active ? "text-primary-foreground" : "text-foreground hover:bg-secondary")}
          >
            {active && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-primary" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
