import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { personBySlug, people, nominations } from "@/lib/data";

export async function POST(req:Request) {
  try {
    const body=await req.json();
    const slug=String(body.slug||"").trim().toLowerCase();
    const voterName=personBySlug[slug];
    const incoming=body.answers as Record<string,unknown>;
    if(!voterName) return NextResponse.json({error:"Оролцогч олдсонгүй."},{status:404});
    if(!incoming || typeof incoming!=="object" || Array.isArray(incoming))
      return NextResponse.json({error:"Сонголтын мэдээлэл буруу байна."},{status:400});

    const answers:Record<string,string[]>={};
    for(let i=0;i<nominations.length;i++){
      const value=incoming[i];
      const selected=Array.isArray(value)?value:(typeof value==="string"&&value?[value]:[]);
      if(selected.some(name=>typeof name!=="string"||!people.includes(name)))
        return NextResponse.json({error:"Буруу хүний сонголт байна."},{status:400});
      answers[String(i)]=[...new Set(selected as string[])];
    }
    if(Object.values(answers).every(selected=>selected.length===0))
      return NextResponse.json({error:"Дор хаяж нэг номинацид хүн сонгоно уу."},{status:400});

    const {error}=await supabaseAdmin().from("votes").insert({voter_name:voterName,answers});
    if(error?.code==="23505") return NextResponse.json({error:"Таны нэрээр санал аль хэдийн бүртгэгдсэн байна."},{status:409});
    if(error) throw error;
    return NextResponse.json({ok:true});
  } catch(e) {
    console.error(e);
    return NextResponse.json({error:"Санал хадгалахад алдаа гарлаа. Тохиргоог шалгана уу."},{status:500});
  }
}
