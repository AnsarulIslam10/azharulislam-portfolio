"use server";

import { getProjectCards } from "@/lib/queries";
import { listParamsSchema } from "@/lib/validations";

export async function loadMoreProjects(input: unknown) {
  const parsed = listParamsSchema.safeParse(input);
  if (!parsed.success) return { items: [], hasMore: false };
  return getProjectCards(parsed.data);
}
