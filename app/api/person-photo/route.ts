import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { Readable } from "node:stream";
import { personBySlug } from "@/lib/data";

export const runtime = "nodejs";

function configureCloudinary() {
  if (!process.env.CLOUDINARY_URL) {
    throw new Error("Cloudinary тохиргоо олдсонгүй.");
  }
  cloudinary.config({ secure: true });
}

function uploadBuffer(buffer: Buffer, slug: string): Promise<{ secure_url: string }> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "supernova-people",
        public_id: slug,
        resource_type: "image",
        overwrite: true,
        invalidate: true,
        transformation: [{ width: 1200, height: 1200, crop: "limit" }, { quality: "auto", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error || !result) reject(error || new Error("Cloudinary upload үр дүн буцаасангүй."));
        else resolve({ secure_url: result.secure_url });
      }
    );
    Readable.from(buffer).pipe(stream);
  });
}

export async function POST(req: Request) {
  try {
    configureCloudinary();
    const form = await req.formData();
    const slug = String(form.get("slug") || "").toLowerCase();
    const file = form.get("photo");
    if (!personBySlug[slug]) return NextResponse.json({ error: "Хувийн линк буруу байна." }, { status: 400 });
    if (!(file instanceof File)) return NextResponse.json({ error: "Зураг сонгоно уу." }, { status: 400 });
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) return NextResponse.json({ error: "JPG, PNG эсвэл WebP зураг сонгоно уу." }, { status: 400 });
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Зургийн хэмжээ 5MB-аас бага байх ёстой." }, { status: 400 });
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await uploadBuffer(buffer, slug);
    return NextResponse.json({ url: result.secure_url });
  } catch (error) {
    console.error("Cloudinary participant photo upload:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Зураг хадгалахад алдаа гарлаа." }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    configureCloudinary();
    const slug = new URL(req.url).searchParams.get("slug")?.toLowerCase() || "";
    if (!personBySlug[slug]) return NextResponse.json({ error: "Хувийн линк буруу байна." }, { status: 400 });
    try {
      try {
        const result = await cloudinary.api.resource("supernova-people/" + slug, { resource_type: "image" });
        return NextResponse.json({ url: result.secure_url });
      } catch (legacyError) {
        // Keep previously uploaded Zoljargal photo available after correcting the slug typo.
        if (slug === "zoljargal") {
          const legacy = await cloudinary.api.resource("supernova-people/zoljaral", { resource_type: "image" });
          return NextResponse.json({ url: legacy.secure_url });
        }
        throw legacyError;
      }
    } catch (error) {
      const cloudError = error as { http_code?: number; error?: { http_code?: number } };
      if (cloudError.http_code === 404 || cloudError.error?.http_code === 404) return NextResponse.json({ url: null });
      throw error;
    }
  } catch (error) {
    console.error("Cloudinary participant photo read:", error);
    return NextResponse.json({ error: "Зураг уншихад алдаа гарлаа." }, { status: 500 });
  }
}
