import { Skeleton } from "@/components/ui/skeleton";

const RATIOS = [1.3, 0.8, 1.5, 1, 1.2, 0.9, 1.4, 1.1, 0.75, 1.35, 1, 1.25, 0.95, 1.45];

export function GridSkeleton() {
  return (
    <div aria-hidden className="columns-2 gap-3 sm:columns-3 sm:gap-4 min-[900px]:columns-4 min-[1280px]:columns-5 min-[1600px]:columns-6">
      {RATIOS.map((r, i) => (
        <div key={i} className="mb-4 break-inside-avoid">
          <Skeleton className="w-full rounded-2xl" style={{ aspectRatio: `1 / ${r}` }} />
          <Skeleton className="mt-2 h-3 w-2/3" />
        </div>
      ))}
    </div>
  );
}
