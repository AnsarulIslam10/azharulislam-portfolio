export type ProjectCard = {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  featuredImage: string;
  featuredWidth: number;
  featuredHeight: number;
  category: { name: string; slug: string } | null;
};

export type ActionResult<T = object> =
  | ({ ok: true } & T)
  | { ok: false; error: string; fieldErrors?: Record<string, string> };
