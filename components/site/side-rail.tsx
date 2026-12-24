"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Aperture, Compass, Home, Info, User2 } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";

const ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/about", label: "About Me", icon: User2 },
  { href: "/categories", label: "Explore", icon: Compass },
];

export function SideRail() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      {/* Desktop / tablet: left rail */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-[72px] flex-col items-center gap-2 border-r bg-background py-4 md:flex">
        <Link
          href="/"
          aria-label="Home"
          className="mb-3 grid h-12 w-14 place-items-center rounded-full"
        >
          <Image
            src="/logo.png"
            alt="Website Logo"
            width={150}
            height={50}
            priority
          />
        </Link>
        <nav aria-label="Main" className="flex flex-col items-center gap-2">
          {ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative grid h-12 w-12 place-items-center rounded-2xl transition-colors",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="rail-pill"
                    className="absolute inset-0 rounded-2xl bg-secondary"
                    transition={{ type: "spring", stiffness: 500, damping: 36 }}
                  />
                )}
                <Icon
                  className="relative h-6 w-6"
                  strokeWidth={active ? 2.5 : 2}
                />
                <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile: bottom bar */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-50 flex h-16 items-center justify-around border-t bg-background/95 backdrop-blur md:hidden"
      >
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "grid h-12 w-16 place-items-center rounded-2xl",
                active ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <Icon className="h-6 w-6" strokeWidth={active ? 2.5 : 2} />
            </Link>
          );
        })}
      </nav>
    </>
  );
}
