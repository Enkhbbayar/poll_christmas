import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { people } from "@/lib/data";
const SLUGS:Record<string,string>={"Бат":"bat","Болд":"bold","Дорж":"dorj","Сүх":"sukh","Ганаа":"ganaa","Мөнхөө":"munkhuu"};
export async function POST(req:Request){
 try{
  const form=await req.formData();
  const key=String(form.get("key")||"");
  const person=String(form.get("person")||"");
  const file=form.get("photo");
  if(!process.env.ADMIN_PASSWORD||key!==process.env.ADMIN_PASSWORD)return NextResponse.json({error:"Админы эрх баталгаажаагүй."},{status:401});
  if(!people.includes(person)||!SLUGS[person])return NextResponse.json({error:"Оролцогч олдсонгүй."},{status:400});
  if(!(file instanceof File))return NextResponse.json({error:"Зураг сонгоно уу."},{status:400});
  const types:Record<string,string>={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"};
  const ext=types[file.type];
  if(!ext)return NextResponse.json({error:"Зөвхөн JPG, PNG, WebP зураг зөвшөөрнө."},{status:400});
  if(file.size>5242880)return NextResponse.json({error:"Зургийн хэмжээ 5MB-аас хэтэрч болохгүй."},{status:400});
  const path=SLUGS[person]+"."+ext;
  const storage=supabaseAdmin().storage.from("supernova-people");
  const {error}=await storage.upload(path,file,{upsert:true,contentType:file.type,cacheControl:"3600"});
  if(error)throw error;
  const {data}=storage.getPublicUrl(path);
  return NextResponse.json({ok:true,url:data.publicUrl+"?v="+Date.now()});
 }catch(error){console.error("Person photo upload error:",error);return NextResponse.json({error:"Зураг хадгалахад алдаа гарлаа."},{status:500});}
}