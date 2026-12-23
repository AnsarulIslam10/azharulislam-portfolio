import { GridSkeleton } from "@/components/projects/grid-skeleton";

export default function Loading() {
  return (
    <main className="mx-auto max-w-[1800px] px-3 pb-16 pt-4 sm:px-5">
      <GridSkeleton />
    </main>
  );
}
