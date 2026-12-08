import { v2 as cloudinary } from "cloudinary";
import type { UploadApiResponse } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export { cloudinary };

/**
 * Uploads a Buffer (from a file uploaded from PC) directly to Cloudinary
 */
export async function uploadBufferToCloudinary(
  buffer: Buffer,
  folder = "rumwe360/products",
  filenamePrefix = "item"
): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const cleanPrefix = filenamePrefix.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 30);
    const publicId = `${cleanPrefix}_${Date.now()}`;

    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: "image",
        transformation: [
          { quality: "auto", fetch_format: "auto" },
        ],
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary upload_stream error:", error);
          return reject(error);
        }
        if (!result) {
          return reject(new Error("Cloudinary returned empty response"));
        }
        resolve(result);
      }
    );

    stream.end(buffer);
  });
}

/**
 * Uploads a base64 data URI or remote image URL to Cloudinary
 */
export async function uploadSourceToCloudinary(
  source: string,
  folder = "rumwe360/products"
): Promise<UploadApiResponse> {
  return cloudinary.uploader.upload(source, {
    folder,
    resource_type: "image",
    transformation: [
      { quality: "auto", fetch_format: "auto" },
    ],
  });
}
