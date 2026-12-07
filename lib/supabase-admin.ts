import { createClient } from "@supabase/supabase-js";
import { createHmac } from "node:crypto";

function base64url(value: string) {
  return Buffer.from(value).toString("base64url");
}

function createServiceRoleJwt(secret: string) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64url(JSON.stringify({
    iss: "supabase",
    ref: process.env.SUPABASE_PROJECT_REF,
    role: "service_role",
    aud: "authenticated",
    iat: now,
    exp: now + 60 * 60,
  }));
  const unsigned = header + "." + payload;
  const signature = createHmac("sha256", secret).update(unsigned).digest("base64url");
  return unsigned + "." + signature;
}

export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const apiKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  const jwtSecret = process.env.SUPABASE_JWT_SECRET;
  if (!url || !apiKey || !jwtSecret) throw new Error("Missing Supabase URL, publishable API key, or JWT signing secret");
  const serviceJwt = createServiceRoleJwt(jwtSecret);
  return createClient(url, apiKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${serviceJwt}` } },
  });
}
