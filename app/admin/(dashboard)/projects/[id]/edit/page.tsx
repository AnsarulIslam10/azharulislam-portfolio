import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/admin/project-form";
import { getAllCategories, getProjectForEdit } from "@/lib/queries";
import type { ProjectInput } from "@/lib/validations";

export const metadata = { title: "Edit project" };

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [p, categories] = await Promise.all([getProjectForEdit(id), getAllCategories()]);
  if (!p) notFound();

  const initial: ProjectInput = {
    title: p.title,
    slug: p.slug,
    shortDescription: p.shortDescription,
    description: p.description,
    featuredImage: { url: p.featuredImage, publicId: p.featuredPublicId, width: p.featuredWidth, height: p.featuredHeight, altText: p.title },
    gallery: p.images.map((i) => ({ url: i.imageUrl, publicId: i.publicId, width: i.width, height: i.height, altText: i.altText })),
    categoryId: p.categoryId,
    tags: p.tags.map((t) => t.tag.name),
    technologies: p.technologies,
    links: p.links.map((l) => ({ label: l.label, url: l.url, type: l.type })),
    isFeatured: p.isFeatured,
    isPublished: p.isPublished,
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Edit project</h1>
      <ProjectForm categories={categories} projectId={p.id} initial={initial} />
    </div>
  );
}
