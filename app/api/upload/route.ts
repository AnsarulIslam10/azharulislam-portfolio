import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/guard";
import { deleteImages, isOwnPublicId, uploadImageBuffer } from "@/lib/cloudinary";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE } from "@/lib/constants";
import { rateLimit } from "@/lib/rate-limit";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

const err = (message: string, status: number) => NextResponse.json({ error: message }, { status });

// Verify the real file signature, not just the client-declared MIME type.
function matchesSignature(b: Buffer, mime: string): boolean {
  switch (mime) {
    case "image/jpeg":
      return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    case "image/png":
      return b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case "image/gif":
      return b.subarray(0, 4).toString("ascii") === "GIF8";
    case "image/webp":
      return b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP";
    default:
      return false;
  }
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return err("Unauthorized", 401);
  if (!rateLimit(`upload:${session.user.id}`, 60, 60_000)) return err("Too many uploads. Slow down.", 429);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return err("Invalid form data", 400);
  }
  const file = form.get("file");
  if (!(file instanceof File)) return err("No file provided", 400);
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) return err("Only JPEG, PNG, WebP or GIF images are allowed", 415);
  if (file.size > MAX_IMAGE_SIZE) return err(`Image must be under ${MAX_IMAGE_SIZE / 1024 / 1024} MB`, 413);

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesSignature(buffer, file.type)) return err("File content does not match its type", 415);

  try {
    const r = await uploadImageBuffer(buffer);
    return NextResponse.json({ url: r.secure_url, publicId: r.public_id, width: r.width, height: r.height });
  } catch (e) {
    console.error("Upload failed", e);
    return err("Upload failed. Check Cloudinary configuration.", 502);
  }
}

// Removes an image that was uploaded but never attached to a saved project.
export async function DELETE(req: Request) {
  if (!(await getAdminSession())) return err("Unauthorized", 401);
  const body = await req.json().catch(() => null);
  const parsed = z.object({ publicId: z.string().min(1).max(300) }).safeParse(body);
  if (!parsed.success || !isOwnPublicId(parsed.data.publicId)) return err("Invalid request", 400);
  const id = parsed.data.publicId;
  const inUse =
    (await prisma.project.count({ where: { featuredPublicId: id } })) + (await prisma.projectImage.count({ where: { publicId: id } }));
  if (inUse > 0) return err("Image is attached to a project", 409);
  await deleteImages([id]);
  return NextResponse.json({ ok: true });
}
