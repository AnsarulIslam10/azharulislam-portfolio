"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/guard";
import { categorySchema, zodFieldErrors } from "@/lib/validations";
import type { ActionResult } from "@/lib/types";
import { revalidateContent } from "@/lib/revalidate";

const UNAUTHORIZED = { ok: false, error: "You are not authorised to do that." } as const;

function fail(e: unknown): ActionResult {
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === "P2002") return { ok: false, error: "A category with that name or slug already exists.", fieldErrors: { slug: "Name or slug already in use" } };
    if (e.code === "P2025") return { ok: false, error: "Category not found." };
  }
  console.error(e);
  return { ok: false, error: "Something went wrong. Please try again." };
}

export async function createCategory(input: unknown): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  const p = categorySchema.safeParse(input);
  if (!p.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: zodFieldErrors(p.error) };
  try {
    await prisma.category.create({ data: { name: p.data.name, slug: p.data.slug, description: p.data.description || null } });
    revalidateContent();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function updateCategory(id: string, input: unknown): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (!z.string().min(1).safeParse(id).success) return { ok: false, error: "Invalid category." };
  const p = categorySchema.safeParse(input);
  if (!p.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: zodFieldErrors(p.error) };
  try {
    await prisma.category.update({ where: { id }, data: { name: p.data.name, slug: p.data.slug, description: p.data.description || null } });
    revalidateContent();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (!z.string().min(1).safeParse(id).success) return { ok: false, error: "Invalid category." };
  try {
    await prisma.category.delete({ where: { id } }); // projects keep existing, categoryId -> null
    revalidateContent();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}
