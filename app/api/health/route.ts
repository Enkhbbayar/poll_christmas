import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
export const dynamic="force-dynamic";
export async function GET() {
 try {
  const {data,error}=await supabaseAdmin().rpc("health_check");
  if(error||data!==true){console.error("Supabase health check failed:",error);return NextResponse.json({ok:false,step:"database",message:error?.message||"Health check failed"},{status:500});}
  return NextResponse.json({ok:true,step:"connected",message:"Supabase холболт хэвийн."});
 } catch(error) {
  console.error("Health check exception:",error);
  return NextResponse.json({ok:false,step:"server",message:error instanceof Error?error.message:"Тодорхойгүй алдаа"},{status:500});
 }
}