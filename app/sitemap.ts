import type { MetadataRoute } from "next";
import { getCategoriesWithCover, getPublishedSlugs } from "@/lib/queries";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, categories] = await Promise.all([getPublishedSlugs(), getCategoriesWithCover()]);
  return [
    { url: site.url, changeFrequency: "daily", priority: 1 },
    { url: `${site.url}/categories`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${site.url}/about`, changeFrequency: "yearly", priority: 0.3 },
    ...categories.map((c) => ({ url: `${site.url}/categories/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.5 })),
    ...projects.map((p) => ({ url: `${site.url}/projects/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
