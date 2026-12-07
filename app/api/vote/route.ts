import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { people, nominations } from "@/lib/data";

export async function POST(req:Request) {
  try {
    const body=await req.json();
    const answers=body.answers as Record<string,string>;
    if(!answers || nominations.some((_,i)=>!answers[i])) return NextResponse.json({error:"Бүх номинацид хүн сонгоно уу."},{status:400});
    const chosen=nominations.map((_,i)=>answers[i]);
    if(chosen.some(p=>!people.includes(p)) || new Set(chosen).size!==chosen.length)
      return NextResponse.json({error:"Хүнийг давхар сонгосон эсвэл буруу сонголт байна."},{status:400});
    const db=supabaseAdmin();
    const anonymousName=`Нууц санал ${crypto.randomUUID()}`;
    const {error}=await db.from("votes").insert({voter_name:anonymousName,answers});
    if(error) throw error;
    return NextResponse.json({ok:true});
  } catch(e) {
    console.error(e);
    return NextResponse.json({error:"Санал хадгалахад алдаа гарлаа. Тохиргоогоо шалгана уу."},{status:500});
  }
}
