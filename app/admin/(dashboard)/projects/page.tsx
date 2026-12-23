import Image from "next/image";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { ProjectRowActions } from "@/components/admin/project-row-actions";
import { getAdminProjects, getAllCategories } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Projects" };

type SP = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function AdminProjectsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = first(sp.q)?.trim().slice(0, 100) || undefined;
  const category = first(sp.category) || undefined;
  const status = first(sp.status) === "published" || first(sp.status) === "draft" ? first(sp.status) : undefined;
  const page = Math.max(1, Math.min(1000, parseInt(first(sp.page) ?? "1", 10) || 1));

  const [{ items, total, pages }, categories] = await Promise.all([getAdminProjects({ q, category, status, page }), getAllCategories()]);

  const pageHref = (n: number) => {
    const s = new URLSearchParams();
    if (q) s.set("q", q);
    if (category) s.set("category", category);
    if (status) s.set("status", status);
    s.set("page", String(n));
    return `/admin/projects?${s}`;
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Projects <span className="text-base font-normal text-muted-foreground">({total})</span></h1>
        <Button asChild variant="brand"><Link href="/admin/projects/new"><Plus className="h-4 w-4" />New project</Link></Button>
      </div>

      <form method="get" className="mb-6 grid gap-2 sm:grid-cols-[1fr_12rem_10rem_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input name="q" defaultValue={q} placeholder="Search by title or slug" aria-label="Search projects" className="pl-10" />
        </div>
        <NativeSelect name="category" defaultValue={category ?? ""} aria-label="Filter by category">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </NativeSelect>
        <NativeSelect name="status" defaultValue={status ?? ""} aria-label="Filter by status">
          <option value="">Any status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </NativeSelect>
        <Button type="submit" variant="secondary">Filter</Button>
      </form>

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-12 text-center text-muted-foreground">No projects match. Adjust the filters or create a new project.</p>
      ) : (
        <ul className="divide-y rounded-2xl border bg-card">
          {items.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-4 p-3 sm:flex-nowrap">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                <Image src={p.featuredImage} alt="" fill sizes="56px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/projects/${p.id}/edit`} className="block truncate font-medium hover:underline">{p.title}</Link>
                <p className="truncate text-xs text-muted-foreground">/{p.slug} · {p.category?.name ?? "Uncategorised"} · {formatDate(p.createdAt)}</p>
              </div>
              <div className="flex gap-1.5">
                <Badge className={p.isPublished ? "bg-emerald-100 text-emerald-800" : undefined}>{p.isPublished ? "Published" : "Draft"}</Badge>
                {p.isFeatured && <Badge className="bg-brand/10 text-brand">Featured</Badge>}
              </div>
              <ProjectRowActions id={p.id} slug={p.slug} title={p.title} isPublished={p.isPublished} isFeatured={p.isFeatured} />
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-3 text-sm">
          {page > 1 ? <Button asChild variant="outline" size="sm"><Link href={pageHref(page - 1)}>Previous</Link></Button> : <span />}
          <span className="text-muted-foreground">Page {page} of {pages}</span>
          {page < pages ? <Button asChild variant="outline" size="sm"><Link href={pageHref(page + 1)}>Next</Link></Button> : <span />}
        </nav>
      )}
    </div>
  );
}
