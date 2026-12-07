import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const hasUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasSecretKey = Boolean(
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  if (!hasUrl || !hasSecretKey) {
    return NextResponse.json({
      ok: false,
      step: "environment",
      hasSupabaseUrl: hasUrl,
      hasServerKey: hasSecretKey,
      message: "Vercel Environment Variables дутуу байна."
    }, { status: 500 });
  }

  try {
    const { error } = await supabaseAdmin()
      .from("votes")
      .select("id")
      .limit(1);

    if (error) {
      console.error("Supabase health check failed:", error);
      return NextResponse.json({
        ok: false,
        step: "database",
        code: error.code ?? null,
        message: error.message
      }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      step: "connected",
      message: "Supabase холболт болон votes хүснэгт хэвийн."
    });
  } catch (error) {
    console.error("Health check exception:", error);
    return NextResponse.json({
      ok: false,
      step: "server",
      message: error instanceof Error ? error.message : "Тодорхойгүй алдаа"
    }, { status: 500 });
  }
}
