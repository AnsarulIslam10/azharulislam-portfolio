import Image from "next/image";
import Link from "next/link";
import { FolderPlus, Plus, Settings2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDashboardData } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const d = await getDashboardData();
  const stats = [
    { label: "Portfolio items", value: d.total },
    { label: "Published", value: d.published },
    { label: "Drafts", value: d.drafts },
    { label: "Categories", value: d.categories },
  ];
  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="brand"><Link href="/admin/projects/new"><Plus className="h-4 w-4" />New project</Link></Button>
          <Button asChild variant="outline"><Link href="/admin/projects"><Settings2 className="h-4 w-4" />Manage projects</Link></Button>
          <Button asChild variant="outline"><Link href="/admin/categories"><FolderPlus className="h-4 w-4" />Categories</Link></Button>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border bg-card p-5">
            <dd className="text-3xl font-semibold tabular-nums">{s.value}</dd>
            <dt className="mt-1 text-sm text-muted-foreground">{s.label}</dt>
          </div>
        ))}
      </dl>

      <section>
        <h2 className="mb-4 text-lg font-semibold">Recently uploaded</h2>
        {d.recent.length === 0 ? (
          <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">Nothing uploaded yet. Create your first project to get started.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {d.recent.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/projects/${p.id}/edit`} className="group block">
                  <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
                    <Image src={p.featuredImage} alt="" fill sizes="(min-width:1024px) 16vw, 33vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
                  </div>
                  <p className="mt-2 truncate text-sm font-medium">{p.title}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{formatDate(p.createdAt)}</span>
                    {!p.isPublished && <Badge className="px-2 py-0.5">Draft</Badge>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
