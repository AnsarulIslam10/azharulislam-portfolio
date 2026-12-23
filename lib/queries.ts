import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ADMIN_PAGE_SIZE, PAGE_SIZE } from "@/lib/constants";
import type { ListParams } from "@/lib/validations";
import type { ProjectCard } from "@/lib/types";

const cardSelect = {
  id: true,
  slug: true,
  title: true,
  shortDescription: true,
  featuredImage: true,
  featuredWidth: true,
  featuredHeight: true,
  category: { select: { name: true, slug: true } },
} satisfies Prisma.ProjectSelect;

export async function getProjectCards(params: ListParams): Promise<{ items: ProjectCard[]; hasMore: boolean }> {
  const { q, category, featured } = params;
  const page = params.page ?? 1;

  const where: Prisma.ProjectWhereInput = {
    isPublished: true,
    ...(featured ? { isFeatured: true } : {}),
    ...(category ? { category: { slug: category } } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { shortDescription: { contains: q, mode: "insensitive" } },
            { descriptionText: { contains: q, mode: "insensitive" } },
            { tags: { some: { tag: { name: { contains: q, mode: "insensitive" } } } } },
          ],
        }
      : {}),
  };

  const rows = await prisma.project.findMany({
    where,
    select: cardSelect,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE + 1,
  });
  return { items: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE };
}

export function getNavCategories() {
  return prisma.category.findMany({
    where: { projects: { some: { isPublished: true } } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });
}

export function getCategoriesWithCover() {
  return prisma.category.findMany({
    where: { projects: { some: { isPublished: true } } },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      _count: { select: { projects: { where: { isPublished: true } } } },
      projects: {
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { featuredImage: true, featuredWidth: true, featuredHeight: true, title: true },
      },
    },
  });
}

export function getCategoryBySlug(slug: string) {
  return prisma.category.findUnique({ where: { slug } });
}

export function getProjectBySlug(slug: string) {
  return prisma.project.findUnique({
    where: { slug },
    include: {
      category: true,
      images: { orderBy: { order: "asc" } },
      tags: { include: { tag: true } },
      links: { orderBy: { order: "asc" } },
    },
  });
}

const adjacentSelect = { slug: true, title: true, featuredImage: true } satisfies Prisma.ProjectSelect;

export async function getAdjacentProjects(createdAt: Date) {
  const [newer, older] = await Promise.all([
    prisma.project.findFirst({
      where: { isPublished: true, createdAt: { gt: createdAt } },
      orderBy: { createdAt: "asc" },
      select: adjacentSelect,
    }),
    prisma.project.findFirst({
      where: { isPublished: true, createdAt: { lt: createdAt } },
      orderBy: { createdAt: "desc" },
      select: adjacentSelect,
    }),
  ]);
  return { newer, older };
}

export async function getRelatedProjects(project: { id: string; categoryId: string | null; tagIds: string[] }): Promise<ProjectCard[]> {
  const or: Prisma.ProjectWhereInput[] = [];
  if (project.categoryId) or.push({ categoryId: project.categoryId });
  if (project.tagIds.length) or.push({ tags: { some: { tagId: { in: project.tagIds } } } });

  const related = or.length
    ? await prisma.project.findMany({
        where: { isPublished: true, id: { not: project.id }, OR: or },
        select: cardSelect,
        orderBy: { createdAt: "desc" },
        take: 10,
      })
    : [];
  if (related.length >= 4) return related;

  const fill = await prisma.project.findMany({
    where: { isPublished: true, id: { notIn: [project.id, ...related.map((r) => r.id)] } },
    select: cardSelect,
    orderBy: { createdAt: "desc" },
    take: 8 - related.length,
  });
  return [...related, ...fill];
}

export function getPublishedSlugs() {
  return prisma.project.findMany({ where: { isPublished: true }, select: { slug: true, updatedAt: true } });
}

// ---------- admin ----------

export async function getDashboardData() {
  const [total, published, featured, categories, recent] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { isPublished: true } }),
    prisma.project.count({ where: { isFeatured: true } }),
    prisma.category.count(),
    prisma.project.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      select: { id: true, title: true, featuredImage: true, isPublished: true, createdAt: true, category: { select: { name: true } } },
    }),
  ]);
  return { total, published, drafts: total - published, featured, categories, recent };
}

export async function getAdminProjects(opts: { q?: string; category?: string; status?: string; page: number }) {
  const where: Prisma.ProjectWhereInput = {
    ...(opts.q
      ? { OR: [{ title: { contains: opts.q, mode: "insensitive" } }, { slug: { contains: opts.q, mode: "insensitive" } }] }
      : {}),
    ...(opts.category ? { categoryId: opts.category } : {}),
    ...(opts.status === "published" ? { isPublished: true } : opts.status === "draft" ? { isPublished: false } : {}),
  };
  const [total, items] = await Promise.all([
    prisma.project.count({ where }),
    prisma.project.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (opts.page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      select: {
        id: true,
        slug: true,
        title: true,
        featuredImage: true,
        isPublished: true,
        isFeatured: true,
        createdAt: true,
        category: { select: { name: true } },
      },
    }),
  ]);
  return { items, total, pages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)) };
}

export function getProjectForEdit(id: string) {
  return prisma.project.findUnique({
    where: { id },
    include: {
      images: { orderBy: { order: "asc" } },
      tags: { include: { tag: true } },
      links: { orderBy: { order: "asc" } },
    },
  });
}

export function getAllCategories() {
  return prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
}

export function getCategoriesWithCounts() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, description: true, _count: { select: { projects: true } } },
  });
}
