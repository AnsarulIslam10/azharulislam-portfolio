import { z } from "zod";

export const LINK_TYPES = ["LIVE", "GITHUB", "FIGMA", "BEHANCE", "DRIBBBLE", "VIDEO", "CUSTOM"] as const;
export type LinkTypeValue = (typeof LINK_TYPES)[number];

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const slugMsg = "Use lowercase letters, numbers and single hyphens";

const httpUrl = z
  .string()
  .trim()
  .url("Enter a valid URL")
  .refine((u) => /^https?:\/\//i.test(u), "URL must start with http:// or https://");

export const imageSchema = z.object(
  {
    url: z
      .string()
      .url()
      .refine((u) => u.startsWith("https://res.cloudinary.com/"), "Invalid image source"),
    publicId: z.string().min(1).max(300),
    width: z.number().int().positive().max(20000),
    height: z.number().int().positive().max(20000),
    altText: z.string().trim().max(200),
    fresh: z.boolean().optional(),
  },
  { required_error: "An image is required", invalid_type_error: "An image is required" },
);

export const linkSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(60),
  url: httpUrl,
  type: z.enum(LINK_TYPES),
});

export const projectSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  slug: z.string().trim().min(1, "Slug is required").max(140).regex(slugRegex, slugMsg),
  shortDescription: z.string().trim().max(300, "Keep it under 300 characters"),
  description: z.string().max(50000),
  featuredImage: imageSchema,
  gallery: z.array(imageSchema).max(20, "Up to 20 gallery images"),
  categoryId: z.string().min(1).nullable(),
  tags: z.array(z.string().trim().min(1).max(30)).max(15, "Up to 15 tags"),
  technologies: z.array(z.string().trim().min(1).max(40)).max(20, "Up to 20 items"),
  links: z.array(linkSchema).max(10, "Up to 10 links"),
  isFeatured: z.boolean(),
  isPublished: z.boolean(),
});
export type ProjectInput = z.infer<typeof projectSchema>;
export type ImageInput = z.infer<typeof imageSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(60),
  slug: z.string().trim().min(1, "Slug is required").max(80).regex(slugRegex, slugMsg),
  description: z.string().trim().max(300),
});
export type CategoryInput = z.infer<typeof categorySchema>;

export const loginSchema = z.object({
  email: z.string().trim().email().max(200),
  password: z.string().min(1).max(200),
});

export const listParamsSchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(100).optional(),
  featured: z.boolean().optional(),
  page: z.number().int().min(1).max(500).optional(),
});
export type ListParams = z.infer<typeof listParamsSchema>;

export function zodFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
