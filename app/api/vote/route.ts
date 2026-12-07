import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { personBySlug, people, nominations } from "@/lib/data";

export async function POST(req:Request) {
  try {
    const body=await req.json();
    const slug=String(body.slug||"").trim().toLowerCase();
    const voterName=personBySlug[slug];
    const answers=body.answers as Record<string,string>;
    if(!voterName) return NextResponse.json({error:"Оролцогч олдсонгүй."},{status:404});
    if(!answers || nominations.some((_,i)=>!answers[i])) return NextResponse.json({error:"Бүх номинацид хүн сонгоно уу."},{status:400});
    const chosen=nominations.map((_,i)=>answers[i]);
    if(chosen.some(p=>!people.includes(p)) || new Set(chosen).size!==chosen.length)
      return NextResponse.json({error:"Хүнийг давхар сонгосон эсвэл буруу сонголт байна."},{status:400});
    const {error}=await supabaseAdmin().from("votes").insert({voter_name:voterName,answers});
    if(error?.code==="23505") return NextResponse.json({error:"Таны нэрээр санал аль хэдийн бүртгэгдсэн байна."},{status:409});
    if(error) throw error;
    return NextResponse.json({ok:true});
  } catch(e) {
    console.error(e);
    return NextResponse.json({error:"Санал хадгалахад алдаа гарлаа. Тохиргоог шалгана уу."},{status:500});
  }
}
