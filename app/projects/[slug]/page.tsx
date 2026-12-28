import { cache } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays } from "lucide-react";
import { auth } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { ProjectGallery } from "@/components/projects/gallery";
import { ShareButton } from "@/components/projects/share-button";
import { LinkIcon } from "@/components/projects/link-icon";
import { MasonryGrid } from "@/components/projects/masonry-grid";
import { getAdjacentProjects, getProjectBySlug, getRelatedProjects } from "@/lib/queries";
import { sanitizeRichText } from "@/lib/sanitize";
import { site } from "@/lib/site";
import { formatDate } from "@/lib/utils";
import type { LinkTypeValue } from "@/lib/validations";

type Props = { params: Promise<{ slug: string }> };

const load = cache(async (slug: string) => {
  const project = await getProjectBySlug(slug);
  if (!project) return null;
  if (!project.isPublished) {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") return null; // drafts are admin-only
  }
  return project;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await load(slug);
  if (!p) return { title: "Project not found" };
  const description = p.shortDescription || p.descriptionText.slice(0, 160) || site.description;
  const url = `${site.url}/projects/${p.slug}`;
  return {
    title: p.title,
    description,
    alternates: { canonical: url },
    robots: p.isPublished ? undefined : { index: false, follow: false },
    openGraph: {
      type: "article",
      title: p.title,
      description,
      url,
      publishedTime: p.createdAt.toISOString(),
      images: [{ url: p.featuredImage, width: p.featuredWidth, height: p.featuredHeight, alt: p.title }],
    },
    twitter: { card: "summary_large_image", title: p.title, description, images: [p.featuredImage] },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = await load(slug);
  if (!p) notFound();

  const [{ newer, older }, related] = await Promise.all([
    getAdjacentProjects(p.createdAt),
    getRelatedProjects({ id: p.id, categoryId: p.categoryId, tagIds: p.tags.map((t) => t.tagId) }),
  ]);

  const images = [
    { url: p.featuredImage, width: p.featuredWidth, height: p.featuredHeight, alt: p.title },
    ...p.images.map((i) => ({ url: i.imageUrl, width: i.width, height: i.height, alt: i.altText || p.title })),
  ];
  const html = sanitizeRichText(p.description);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6">
      <Link href="/" className="mb-5 inline-flex items-center gap-1.5 rounded-full py-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>

      {!p.isPublished && <p className="mb-4 rounded-xl bg-secondary px-4 py-2 text-sm">Draft — only admins can see this page.</p>}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
        <div>
          <ProjectGallery images={images} />
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          {p.category && (
            <Link href={`/categories/${p.category.slug}`} className="mb-3 inline-block">
              <Badge className="hover:bg-secondary/70">{p.category.name}</Badge>
            </Link>
          )}
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{p.title}</h1>
          {p.shortDescription && <p className="mt-3 text-lg text-muted-foreground">{p.shortDescription}</p>}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <ShareButton title={p.title} url={`${site.url}/projects/${p.slug}`} />
            <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <CalendarDays className="h-4 w-4" aria-hidden />
              <time dateTime={p.createdAt.toISOString()}>{formatDate(p.createdAt)}</time>
            </span>
          </div>

          {html && <div className="prose prose-neutral mt-8 max-w-none prose-a:text-brand" dangerouslySetInnerHTML={{ __html: html }} />}

          {p.links.length > 0 && (
            <section className="mt-8" aria-label="Links">
              <ul className="flex flex-wrap gap-2">
                {p.links.map((l) => (
                  <li key={l.id}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full border border-input bg-card px-4 text-sm font-medium transition-colors hover:bg-secondary">
                      <LinkIcon type={l.type as LinkTypeValue} className="h-4 w-4" />
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {p.technologies.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-2 text-sm font-semibold">Tools &amp; technologies</h2>
              <ul className="flex flex-wrap gap-2">
                {p.technologies.map((t) => (
                  <li key={t}><Badge className="bg-card ring-1 ring-border">{t}</Badge></li>
                ))}
              </ul>
            </section>
          )}

          {p.tags.length > 0 && (
            <section className="mt-6">
              <h2 className="mb-2 text-sm font-semibold">Tags</h2>
              <ul className="flex flex-wrap gap-2">
                {p.tags.map(({ tag }) => (
                  <li key={tag.id}>
                    <Link href={`/?q=${encodeURIComponent(tag.name)}`}><Badge className="hover:bg-secondary/70">#{tag.name}</Badge></Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      {(newer || older) && (
        <nav aria-label="More projects" className="mt-14 grid gap-3 sm:grid-cols-2">
          {newer ? (
            <Link href={`/projects/${newer.slug}`} className="group flex items-center gap-3 rounded-2xl border bg-card p-3 transition-colors hover:bg-secondary/60">
              <ArrowLeft className="ml-1 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
              <Image src={newer.featuredImage} alt="" width={56} height={56} className="h-14 w-14 rounded-xl object-cover" />
              <span className="min-w-0"><span className="block text-xs text-muted-foreground">Newer</span><span className="block truncate font-medium">{newer.title}</span></span>
            </Link>
          ) : <span />}
          {older && (
            <Link href={`/projects/${older.slug}`} className="group flex items-center justify-end gap-3 rounded-2xl border bg-card p-3 text-right transition-colors hover:bg-secondary/60">
              <span className="min-w-0"><span className="block text-xs text-muted-foreground">Older</span><span className="block truncate font-medium">{older.title}</span></span>
              <Image src={older.featuredImage} alt="" width={56} height={56} className="h-14 w-14 rounded-xl object-cover" />
              <ArrowRight className="mr-1 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          )}
        </nav>
      )}

      {related.length > 0 && (
        <section className="mt-16" aria-labelledby="related">
          <h2 id="related" className="mb-5 text-xl font-semibold">More to explore</h2>
          <MasonryGrid initialItems={related} initialHasMore={false} params={null} />
        </section>
      )}
    </main>
  );
}
