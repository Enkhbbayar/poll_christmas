import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { Readable } from "node:stream";
import { people } from "@/lib/data";

export const runtime = "nodejs";
const SLUGS: Record<string,string> = {"Бат":"bat","Болд":"bold","Дорж":"dorj","Сүх":"sukh","Ганаа":"ganaa","Мөнхөө":"munkhuu"};

function ensureCloudinary() {
  if (!process.env.CLOUDINARY_URL) throw new Error("Cloudinary тохиргоо олдсонгүй.");
  cloudinary.config({ secure: true });
}
function upload(buffer: Buffer, slug: string): Promise<{secure_url:string}> {
  return new Promise((resolve,reject)=>{
    const stream=cloudinary.uploader.upload_stream({
      folder:"supernova-people", public_id:slug, resource_type:"image", overwrite:true, invalidate:true,
      transformation:[{width:1200,height:1200,crop:"limit"},{quality:"auto",fetch_format:"auto"}]
    },(error,result)=>{if(error||!result)reject(error||new Error("Upload үр дүн алга."));else resolve({secure_url:result.secure_url});});
    Readable.from(buffer).pipe(stream);
  });
}
export async function POST(req:Request) {
  try {
    ensureCloudinary();
    const form=await req.formData();
    const key=String(form.get("key")||"");
    const person=String(form.get("person")||"");
    const file=form.get("photo");
    if(!process.env.ADMIN_PASSWORD||key!==process.env.ADMIN_PASSWORD)return NextResponse.json({error:"Админы эрх баталгаажаагүй."},{status:401});
    if(!people.includes(person)||!SLUGS[person])return NextResponse.json({error:"Оролцогч олдсонгүй."},{status:400});
    if(!(file instanceof File))return NextResponse.json({error:"Зураг сонгоно уу."},{status:400});
    const types=["image/jpeg","image/png","image/webp"];
    if(!types.includes(file.type))return NextResponse.json({error:"Зөвхөн JPG, PNG, WebP зураг зөвшөөрнө."},{status:400});
    if(file.size>5242880)return NextResponse.json({error:"Зургийн хэмжээ 5MB-аас хэтэрч болохгүй."},{status:400});
    const result=await upload(Buffer.from(await file.arrayBuffer()),SLUGS[person]);
    return NextResponse.json({ok:true,url:result.secure_url});
  } catch(error) {
    console.error("Cloudinary admin participant photo upload:",error);
    return NextResponse.json({error:"Cloudinary зураг хадгалахад алдаа гарлаа."},{status:500});
  }
}
