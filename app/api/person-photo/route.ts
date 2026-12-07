import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { personBySlug } from "@/lib/data";
const SLUGS:Record<string,string>={bat:"bat",bold:"bold",dorj:"dorj",sukh:"sukh",ganaa:"ganaa",munkhuu:"munkhuu"};
export async function POST(req:Request){
 try{
  const form=await req.formData();
  const slug=String(form.get("slug")||"").toLowerCase();
  const file=form.get("photo");
  if(!personBySlug[slug]||!SLUGS[slug])return NextResponse.json({error:"Хувийн линк буруу байна."},{status:400});
  if(!(file instanceof File))return NextResponse.json({error:"Зураг сонгоно уу."},{status:400});
  const types:Record<string,string>={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"};
  const ext=types[file.type];
  if(!ext)return NextResponse.json({error:"JPG, PNG эсвэл WebP зураг сонгоно уу."},{status:400});
  if(file.size>5242880)return NextResponse.json({error:"Зургийн хэмжээ 5MB-аас бага байх ёстой."},{status:400});
  const storage=supabaseAdmin().storage.from("supernova-people");
  const path=slug+"."+ext;
  const {error}=await storage.upload(path,file,{upsert:true,contentType:file.type,cacheControl:"3600"});
  if(error)throw error;
  const {data}=storage.getPublicUrl(path);
  return NextResponse.json({ok:true,url:data.publicUrl+"?v="+Date.now()});
 }catch(error){console.error("Participant photo upload:",error);const detail=error instanceof Error?error.message:"Unknown storage error";return NextResponse.json({error:"Зураг хадгалахад алдаа гарлаа: "+detail},{status:500});}
}
export async function GET(req:Request){
 try{
  const slug=new URL(req.url).searchParams.get("slug")?.toLowerCase()||"";
  if(!personBySlug[slug])return NextResponse.json({error:"Хувийн линк буруу байна."},{status:400});
  const storage=supabaseAdmin().storage.from("supernova-people");
  for(const ext of ["jpg","png","webp"]){
   const path=slug+"."+ext;
   const {data}=storage.getPublicUrl(path);
   const check=await storage.list("",{search:path,limit:1});
   if(check.data?.some(item=>item.name===path))return NextResponse.json({url:data.publicUrl});
  }
  return NextResponse.json({url:null});
 }catch{return NextResponse.json({error:"Зураг уншихад алдаа гарлаа."},{status:500});}
}
