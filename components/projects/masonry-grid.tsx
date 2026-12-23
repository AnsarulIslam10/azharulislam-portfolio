"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "@/components/projects/project-card";
import { GridSkeleton } from "@/components/projects/grid-skeleton";
import { loadMoreProjects } from "@/lib/actions/public";
import type { ProjectCard as Card } from "@/lib/types";
import type { ListParams } from "@/lib/validations";

function useColumnCount() {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    const calc = () => {
      const w = window.innerWidth;
      setN(w < 640 ? 2 : w < 900 ? 3 : w < 1280 ? 4 : w < 1600 ? 5 : 6);
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);
  return n;
}

type Props = {
  initialItems: Card[];
  initialHasMore: boolean;
  /** Filters used when requesting more pages. Pass null for a static list. */
  params: ListParams | null;
};

export function MasonryGrid({ initialItems, initialHasMore, params }: Props) {
  const cols = useColumnCount();
  const [items, setItems] = useState(initialItems);
  const [hasMore, setHasMore] = useState(initialHasMore && !!params);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const page = useRef(1);
  const busy = useRef(false);
  const sentinel = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (busy.current || !params) return;
    busy.current = true;
    setLoading(true);
    setFailed(false);
    try {
      const next = page.current + 1;
      const res = await loadMoreProjects({ ...params, page: next });
      page.current = next;
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...res.items.filter((p) => !seen.has(p.id))];
      });
      setHasMore(res.hasMore);
    } catch {
      setFailed(true);
      toast.error("Couldn't load more projects.");
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, [params]);

  // re-created after each batch so a still-visible sentinel triggers again
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore || failed || cols === null) return;
    const io = new IntersectionObserver((e) => e[0]?.isIntersecting && void loadMore(), { rootMargin: "900px" });
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, failed, cols, items.length, loadMore]);

  const columns = useMemo(() => {
    if (!cols) return [];
    const heights = new Array<number>(cols).fill(0);
    const out: Card[][] = Array.from({ length: cols }, () => []);
    for (const item of items) {
      const i = heights.indexOf(Math.min(...heights));
      out[i].push(item);
      heights[i] += item.featuredHeight / item.featuredWidth + 0.22; // image + caption
    }
    return out;
  }, [items, cols]);

  if (cols === null) return <GridSkeleton />;

  return (
    <>
      <div className="flex items-start gap-3 sm:gap-4">
        {columns.map((col, i) => (
          <div key={i} className="flex min-w-0 flex-1 flex-col gap-3 sm:gap-4">
            {col.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        ))}
      </div>
      <div ref={sentinel} className="flex h-24 items-center justify-center">
        {loading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" aria-label="Loading more" />}
        {failed && <Button variant="outline" onClick={() => void loadMore()}>Load more</Button>}
      </div>
    </>
  );
}
