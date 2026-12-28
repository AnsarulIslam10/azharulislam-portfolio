"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/guard";
import { deleteImages, isOwnPublicId } from "@/lib/cloudinary";
import { htmlToText, sanitizeRichText } from "@/lib/sanitize";
import { slugify } from "@/lib/utils";
import { projectSchema, zodFieldErrors, type ProjectInput } from "@/lib/validations";
import type { ActionResult } from "@/lib/types";
import { revalidateContent } from "@/lib/revalidate";

const UNAUTHORIZED = { ok: false, error: "You are not authorised to do that." } as const;

function revalidateAll() {
  revalidateContent();
}

function uniqueTags(names: string[]) {
  const map = new Map<string, string>();
  for (const name of names) {
    const slug = slugify(name) || encodeURIComponent(name.toLowerCase());
    if (!map.has(slug)) map.set(slug, name.trim());
  }
  return [...map].map(([slug, name]) => ({ slug, name }));
}

function projectData(d: ProjectInput) {
  const html = sanitizeRichText(d.description);
  return {
    title: d.title,
    slug: d.slug,
    shortDescription: d.shortDescription,
    description: html,
    descriptionText: htmlToText(html),
    featuredImage: d.featuredImage.url,
    featuredPublicId: d.featuredImage.publicId,
    featuredWidth: d.featuredImage.width,
    featuredHeight: d.featuredImage.height,
    technologies: [...new Set(d.technologies.map((t) => t.trim()).filter(Boolean))],
    isFeatured: d.isFeatured,
    isPublished: d.isPublished,
    categoryId: d.categoryId,
  };
}

async function validate(input: unknown): Promise<{ data: ProjectInput } | { error: ActionResult }> {
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) {
    return { error: { ok: false, error: "Please fix the highlighted fields.", fieldErrors: zodFieldErrors(parsed.error) } };
  }
  const d = parsed.data;
  const ids = [d.featuredImage.publicId, ...d.gallery.map((g) => g.publicId)];
  if (!ids.every(isOwnPublicId)) return { error: { ok: false, error: "One or more images are not valid uploads." } };
  if (d.categoryId && !(await prisma.category.findUnique({ where: { id: d.categoryId }, select: { id: true } }))) {
    return { error: { ok: false, error: "Selected category no longer exists.", fieldErrors: { categoryId: "Category not found" } } };
  }
  return { data: d };
}

function handleError(e: unknown): ActionResult {
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
    return { ok: false, error: "That slug is already in use.", fieldErrors: { slug: "Slug is already in use" } };
  }
  console.error(e);
  return { ok: false, error: "Something went wrong. Please try again." };
}

const nested = (d: ProjectInput, tagIds: string[]) => ({
  images: {
    create: d.gallery.map((g, i) => ({ imageUrl: g.url, publicId: g.publicId, width: g.width, height: g.height, altText: g.altText, order: i })),
  },
  links: { create: d.links.map((l, i) => ({ label: l.label, url: l.url, type: l.type, order: i })) },
  tags: { create: tagIds.map((tagId) => ({ tagId })) },
});

async function upsertTags(tx: Prisma.TransactionClient, names: string[]) {
  const ids: string[] = [];
  for (const t of uniqueTags(names)) {
    const tag = await tx.tag.upsert({ where: { slug: t.slug }, update: {}, create: t });
    ids.push(tag.id);
  }
  return ids;
}

const cleanupTags = () => prisma.tag.deleteMany({ where: { projects: { none: {} } } });

export async function createProject(input: unknown): Promise<ActionResult<{ id: string }>> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  const v = await validate(input);
  if ("error" in v) return v.error as ActionResult<{ id: string }>;
  const d = v.data;
  try {
    const project = await prisma.$transaction(async (tx) => {
      const tagIds = await upsertTags(tx, d.tags);
      return tx.project.create({ data: { ...projectData(d), ...nested(d, tagIds) }, select: { id: true } });
    });
    revalidateAll();
    return { ok: true, id: project.id };
  } catch (e) {
    return handleError(e) as ActionResult<{ id: string }>;
  }
}

export async function updateProject(id: string, input: unknown): Promise<ActionResult<{ id: string }>> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (!z.string().min(1).safeParse(id).success) return { ok: false, error: "Invalid project." };
  const v = await validate(input);
  if ("error" in v) return v.error as ActionResult<{ id: string }>;
  const d = v.data;
  try {
    const before = await prisma.project.findUnique({
      where: { id },
      select: { featuredPublicId: true, images: { select: { publicId: true } } },
    });
    if (!before) return { ok: false, error: "Project not found." };

    await prisma.$transaction(async (tx) => {
      const tagIds = await upsertTags(tx, d.tags);
      await tx.projectImage.deleteMany({ where: { projectId: id } });
      await tx.projectLink.deleteMany({ where: { projectId: id } });
      await tx.projectTag.deleteMany({ where: { projectId: id } });
      await tx.project.update({ where: { id }, data: { ...projectData(d), ...nested(d, tagIds) } });
    });

    const keep = new Set([d.featuredImage.publicId, ...d.gallery.map((g) => g.publicId)]);
    await deleteImages([before.featuredPublicId, ...before.images.map((i) => i.publicId)].filter((p) => !keep.has(p)));
    await cleanupTags();
    revalidateAll();
    return { ok: true, id };
  } catch (e) {
    return handleError(e) as ActionResult<{ id: string }>;
  }
}

export async function deleteProject(id: string): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (!z.string().min(1).safeParse(id).success) return { ok: false, error: "Invalid project." };
  try {
    const project = await prisma.project.findUnique({
      where: { id },
      select: { featuredPublicId: true, images: { select: { publicId: true } } },
    });
    if (!project) return { ok: false, error: "Project not found." };
    await prisma.project.delete({ where: { id } }); // children cascade
    await deleteImages([project.featuredPublicId, ...project.images.map((i) => i.publicId)]);
    await cleanupTags();
    revalidateAll();
    return { ok: true };
  } catch (e) {
    return handleError(e);
  }
}

async function setFlag(id: string, data: { isPublished: boolean } | { isFeatured: boolean }): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (!z.string().min(1).safeParse(id).success) return { ok: false, error: "Invalid project." };
  try {
    await prisma.project.update({ where: { id }, data });
    revalidateAll();
    return { ok: true };
  } catch (e) {
    return handleError(e);
  }
}

export async function setPublished(id: string, value: boolean) {
  return setFlag(id, { isPublished: z.boolean().parse(value) });
}

export async function setFeatured(id: string, value: boolean) {
  return setFlag(id, { isFeatured: z.boolean().parse(value) });
}
