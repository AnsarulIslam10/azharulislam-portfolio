import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MasonryGrid } from "@/components/projects/masonry-grid";
import { getCategoryBySlug, getProjectCards } from "@/lib/queries";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategoryBySlug((await params).slug);
  if (!category) return { title: "Category not found" };
  return { title: category.name, description: category.description ?? `Projects in ${category.name}.` };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  const listParams = { category: slug };
  const { items, hasMore } = await getProjectCards(listParams);

  return (
    <main className="mx-auto max-w-[1800px] px-3 pb-16 pt-6 sm:px-5">
      <Link href="/categories" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> All categories
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight">{category.name}</h1>
      {category.description && <p className="mt-2 max-w-2xl text-muted-foreground">{category.description}</p>}
      <div className="mt-6">
        {items.length === 0 ? (
          <p className="py-20 text-center text-muted-foreground">No published projects in this category yet.</p>
        ) : (
          <MasonryGrid initialItems={items} initialHasMore={hasMore} params={listParams} />
        )}
      </div>
    </main>
  );
}
