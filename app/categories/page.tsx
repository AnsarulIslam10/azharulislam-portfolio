import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCategoriesWithCover } from "@/lib/queries";

export const metadata: Metadata = { title: "Explore", description: "Browse projects by category." };

export default async function CategoriesPage() {
  const categories = await getCategoriesWithCover();
  return (
    <main className="mx-auto max-w-[1400px] px-3 pb-16 pt-6 sm:px-5">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Explore</h1>
      {categories.length === 0 ? (
        <p className="py-20 text-center text-muted-foreground">No categories with published projects yet.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {categories.map((c) => {
            const cover = c.projects[0];
            return (
              <li key={c.id}>
                <Link href={`/categories/${c.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                    {cover && (
                      <Image src={cover.featuredImage} alt="" fill sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <h2 className="truncate text-lg font-semibold">{c.name}</h2>
                      <p className="text-xs text-white/80">{c._count.projects} {c._count.projects === 1 ? "project" : "projects"}</p>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
