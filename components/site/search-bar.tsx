"use client";
import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";

export function SearchBar() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const current = pathname === "/" ? sp.get("q") ?? "" : "";
  const [value, setValue] = useState(current);
  const [pending, start] = useTransition();

  // keep the input in sync when the URL changes elsewhere (e.g. clearing filters)
  useEffect(() => setValue(current), [current]);

  function go(next: string, replace: boolean) {
    const params = new URLSearchParams(pathname === "/" ? sp.toString() : "");
    const q = next.trim();
    if (q) params.set("q", q);
    else params.delete("q");
    const qs = params.toString();
    start(() => (replace ? router.replace : router.push)(qs ? `/?${qs}` : "/"));
  }

  // live search while on the feed
  useEffect(() => {
    if (pathname !== "/" || value.trim() === current) return;
    const t = setTimeout(() => go(value, true), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        go(value, false);
      }}
      className="relative min-w-0 flex-1"
    >
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search projects, tags…"
        aria-label="Search projects"
        maxLength={100}
        className="h-11 w-full rounded-full bg-secondary pl-10 pr-10 text-sm outline-none transition focus:bg-card focus:ring-2 focus:ring-ring [&::-webkit-search-cancel-button]:hidden"
      />
      {pending ? (
        <Loader2 className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" aria-hidden />
      ) : (
        value && (
          <button type="button" onClick={() => { setValue(""); go("", false); }} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted-foreground hover:bg-secondary">
            <X className="h-4 w-4" />
          </button>
        )
      )}
    </form>
  );
}
