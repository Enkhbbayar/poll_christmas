import { NextResponse } from "next/server";
import { personBySlug } from "@/lib/data";

const FUNCTION_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const API_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

async function callPhotoFunction(method: "GET" | "POST", slug: string, body?: FormData) {
  if (!FUNCTION_URL || !API_KEY) throw new Error("Missing Supabase URL or API key");
  const baseUrl = FUNCTION_URL.endsWith("/") ? FUNCTION_URL.slice(0, -1) : FUNCTION_URL;
  const endpoint = baseUrl + "/functions/v1/participant-photo";
  const headers: Record<string, string> = { apikey: API_KEY };
  if (method === "GET") {
    const response = await fetch(endpoint + "?slug=" + encodeURIComponent(slug), { method, headers, cache: "no-store" });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || "Зураг уншихад алдаа гарлаа.");
    return payload;
  }
  const response = await fetch(endpoint, { method, headers, body });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "Зураг хадгалахад алдаа гарлаа.");
  return payload;
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const slug = String(form.get("slug") || "").toLowerCase();
    const file = form.get("photo");
    if (!personBySlug[slug]) return NextResponse.json({ error: "Хувийн линк буруу байна." }, { status: 400 });
    if (!(file instanceof File)) return NextResponse.json({ error: "Зураг сонгоно уу." }, { status: 400 });
    const types = ["image/jpeg", "image/png", "image/webp"];
    if (!types.includes(file.type)) return NextResponse.json({ error: "JPG, PNG эсвэл WebP зураг сонгоно уу." }, { status: 400 });
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Зургийн хэмжээ 5MB-аас бага байх ёстой." }, { status: 400 });
    return NextResponse.json(await callPhotoFunction("POST", slug, form));
  } catch (error) {
    console.error("Participant photo upload:", error);
    const detail = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: "Зураг хадгалахад алдаа гарлаа: " + detail }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const slug = new URL(req.url).searchParams.get("slug")?.toLowerCase() || "";
    if (!personBySlug[slug]) return NextResponse.json({ error: "Хувийн линк буруу байна." }, { status: 400 });
    return NextResponse.json(await callPhotoFunction("GET", slug));
  } catch (error) {
    console.error("Participant photo read:", error);
    return NextResponse.json({ error: "Зураг уншихад алдаа гарлаа.", detail: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
