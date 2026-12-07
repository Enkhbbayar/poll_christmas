import { createClient } from "@supabase/supabase-js";

export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const apiKey =
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !apiKey) {
    throw new Error("Supabase URL эсвэл Publishable API key тохируулаагүй байна.");
  }

  // The admin_get_votes RPC enforces ADMIN_PASSWORD itself.
  // Use the project's publishable key; do not forge a service-role JWT.
  return createClient(url, apiKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
