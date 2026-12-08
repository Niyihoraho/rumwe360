import { NextRequest, NextResponse } from "next/server";
import { uploadBufferToCloudinary, uploadSourceToCloudinary } from "@/lib/cloudinary";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";

    // 1. JSON payload (base64 or remote URL)
    if (contentType.includes("application/json")) {
      const body = await request.json();
      const { image, url: sourceUrl, folder = "rumwe360/products" } = body;
      const targetSource = image || sourceUrl;

      if (!targetSource || typeof targetSource !== "string") {
        return NextResponse.json(
          { success: false, error: "No image source provided" },
          { status: 400 }
        );
      }

      try {
        const cldResult = await uploadSourceToCloudinary(targetSource, folder);
        return NextResponse.json({
          success: true,
          url: cldResult.secure_url,
          publicId: cldResult.public_id,
          provider: "cloudinary",
        });
      } catch (cldErr: any) {
        console.warn("Cloudinary upload failed for JSON source:", cldErr?.message);
        return NextResponse.json(
          { success: false, error: cldErr.message || "Failed to upload to Cloudinary" },
          { status: 500 }
        );
      }
    }

    // 2. Multipart form data (File uploaded from PC)
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const folder = (formData.get("folder") as string) || "rumwe360/products";

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No image file uploaded from computer. Please choose a file." },
        { status: 400 }
      );
    }

    const MAX_SIZE = 10 * 1024 * 1024; // 10MB
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { success: false, error: "File exceeds 10MB limit. Please choose a smaller image." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const baseName = path
      .basename(file.name, path.extname(file.name))
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 30);

    // Primary: Upload directly to Cloudinary
    try {
      const cldResult = await uploadBufferToCloudinary(buffer, folder, baseName);
      console.log("Uploaded successfully to Cloudinary:", cldResult.secure_url);

      return NextResponse.json({
        success: true,
        url: cldResult.secure_url,
        publicId: cldResult.public_id,
        format: cldResult.format,
        width: cldResult.width,
        height: cldResult.height,
        provider: "cloudinary",
      });
    } catch (cldError: any) {
      console.error("Cloudinary upload error, using local fallback:", cldError?.message);

      // Local fallback in case Cloudinary network fails
      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadsDir, { recursive: true });

      const ext = path.extname(file.name) || ".jpg";
      const filename = `${baseName}_${Date.now()}${ext}`;
      const filePath = path.join(uploadsDir, filename);

      await writeFile(filePath, buffer);

      return NextResponse.json({
        success: true,
        url: `/uploads/${filename}`,
        filename,
        provider: "local-fallback",
        note: "Saved locally because Cloudinary was temporarily unreachable",
      });
    }
  } catch (error: any) {
    console.error("POST /api/upload error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process image upload" },
      { status: 500 }
    );
  }
}
