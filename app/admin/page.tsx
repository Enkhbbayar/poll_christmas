import { v2 as cloudinary } from "cloudinary";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { nominations, people } from "@/lib/data";
import AdminDashboard from "@/components/admin-dashboard";
export const dynamic="force-dynamic";

export default async function Admin({searchParams}:{searchParams:Promise<{key?:string}>}) {
 const params=await searchParams;
 if(!process.env.ADMIN_PASSWORD || params.key!==process.env.ADMIN_PASSWORD)
  return <main><div className="hero"><h1>Админ хэсэг</h1><p>Админы нууц түлхүүр шаардлагатай.</p></div><p className="small">URL: /admin?key=ТАНЫ_ADMIN_PASSWORD</p></main>;
 let rows:any[]=[]; let error=""; let photoUrls:Record<string,string>={};
 try {
  const result=await supabaseAdmin().rpc("admin_get_votes",{p_password:params.key});
  if(result.error) throw result.error;
  const payload=result.data;
  rows=Array.isArray(payload)?payload:(typeof payload==="string"?JSON.parse(payload):[]);
  if(!Array.isArray(rows)) throw new Error("Unexpected admin_get_votes response format");
  if(!process.env.CLOUDINARY_URL) throw new Error("Cloudinary тохиргоо олдсонгүй.");
  cloudinary.config({secure:true});
  const photos=await cloudinary.api.resources({type:"upload",prefix:"supernova-people/",max_results:100});
  const slugToName:Record<string,string>={bat:"Бат",bold:"Болд",dorj:"Дорж",sukh:"Сүх",ganaa:"Ганаа",munkhuu:"Мөнхөө"};
  for(const photo of photos.resources||[]){
   const slug=String(photo.public_id).split("/").pop()?.split(".")[0];
   if(slug&&slugToName[slug])photoUrls[slugToName[slug]]=photo.secure_url;
  }
 } catch(e) {console.error("Admin results error:",e);error="Үр дүн уншихад алдаа гарлаа. Тохиргоог шалгана уу.";}
 return <main className="admin-shell">
  <div className="hero"><p className="eyebrow">SUPERNOVA AWARDS · 2026</p><h1>📊 Саналын үр дүн</h1><p>Нийт оролцогчдын явц ба номинаци тус бүрийн үр дүн</p></div>
  {error&&<p className="error">{error}</p>}
  {!error&&<AdminDashboard rows={rows} nominations={nominations} peopleCount={people.length} adminKey={params.key!} photoUrls={photoUrls}/>}
 </main>;
}
