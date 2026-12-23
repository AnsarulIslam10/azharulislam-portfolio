import "server-only";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export const CLOUDINARY_FOLDER = (process.env.CLOUDINARY_FOLDER ?? "portfolio").replace(/^\/|\/$/g, "");

export function isOwnPublicId(publicId: string): boolean {
  return publicId.startsWith(`${CLOUDINARY_FOLDER}/`) && !publicId.includes("..");
}

export function uploadImageBuffer(buffer: Buffer): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: CLOUDINARY_FOLDER,
          resource_type: "image",
          // optimise before storing: cap the longest side and auto-compress
          transformation: [{ width: 2400, height: 2400, crop: "limit", quality: "auto" }],
        },
        (err, res) => (err || !res ? reject(err ?? new Error("Upload failed")) : resolve(res)),
      )
      .end(buffer);
  });
}

export async function deleteImages(publicIds: string[]): Promise<void> {
  const ids = publicIds.filter(isOwnPublicId);
  if (!ids.length) return;
  try {
    await cloudinary.api.delete_resources(ids);
  } catch (e) {
    console.error("Cloudinary delete failed", e);
  }
}
