import { SearchX } from "lucide-react";
import Link from "next/link";
import { FilterChips } from "@/components/projects/filter-chips";
import { MasonryGrid } from "@/components/projects/masonry-grid";
import { Button } from "@/components/ui/button";
import { getNavCategories, getProjectCards } from "@/lib/queries";
import type { ListParams } from "@/lib/validations";

type SP = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function HomePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = first(sp.q)?.trim().slice(0, 100) || undefined;
  const category = first(sp.category)?.trim().slice(0, 100) || undefined;
  const featured = first(sp.featured) === "1" || undefined;

  const params: ListParams = { q, category, featured };
  const [{ items, hasMore }, categories] = await Promise.all([getProjectCards(params), getNavCategories()]);

  return (
    <main className="mx-auto max-w-[1800px] px-3 pb-16 pt-4 sm:px-5">
      <div className="mb-4">
        <FilterChips categories={categories} q={q} category={category} featured={featured} />
      </div>
      {q && (
        <p className="mb-4 text-sm text-muted-foreground">
          {items.length ? "Results for" : "No results for"} <span className="font-medium text-foreground">&ldquo;{q}&rdquo;</span>
        </p>
      )}
      {items.length === 0 ? (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
          <SearchX className="h-10 w-10 text-muted-foreground" aria-hidden />
          <h1 className="text-xl font-semibold">{q || category || featured ? "Nothing matches yet" : "No projects published yet"}</h1>
          <p className="max-w-sm text-muted-foreground">
            {q || category || featured ? "Try a different search or clear the filters." : "Add your first project from the admin dashboard."}
          </p>
          {(q || category || featured) && <Button asChild variant="outline"><Link href="/">Clear filters</Link></Button>}
        </div>
      ) : (
        <>
          <h1 className="sr-only">Projects</h1>
          <MasonryGrid key={JSON.stringify(params)} initialItems={items} initialHasMore={hasMore} params={params} />
        </>
      )}
    </main>
  );
}
