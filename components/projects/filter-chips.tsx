import Link from "next/link";
import { cn } from "@/lib/utils";

type Props = {
  categories: { id: string; name: string; slug: string }[];
  q?: string;
  category?: string;
  featured?: boolean;
};

function href(p: { q?: string; category?: string; featured?: boolean }) {
  const sp = new URLSearchParams();
  if (p.q) sp.set("q", p.q);
  if (p.category) sp.set("category", p.category);
  if (p.featured) sp.set("featured", "1");
  const s = sp.toString();
  return s ? `/?${s}` : "/";
}

export function FilterChips({ categories, q, category, featured }: Props) {
  const items = [
    { label: "All", to: href({ q }), active: !category && !featured },
    { label: "Featured", to: href({ q, featured: true }), active: !!featured },
    ...categories.map((c) => ({ label: c.name, to: href({ q, category: c.slug }), active: category === c.slug })),
  ];
  return (
    <nav aria-label="Filter projects" className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
      {items.map((i) => (
        <Link
          key={i.label}
          href={i.to}
          aria-current={i.active ? "true" : undefined}
          className={cn("shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors", i.active ? "bg-primary text-primary-foreground" : "bg-secondary hover:bg-secondary/70")}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
