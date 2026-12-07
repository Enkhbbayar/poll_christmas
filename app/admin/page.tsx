import { supabaseAdmin } from "@/lib/supabase-admin";
import { nominations } from "@/lib/data";
export const dynamic="force-dynamic";

export default async function Admin({searchParams}:{searchParams:Promise<{key?:string}>}) {
 const params=await searchParams;
 if(!process.env.ADMIN_PASSWORD || params.key!==process.env.ADMIN_PASSWORD)
  return <main><div className="hero"><h1>Админ хэсэг</h1><p>Админы нууц түлхүүр шаардлагатай.</p></div><p className="small">URL: /admin?key=ТАНЫ_ADMIN_PASSWORD</p></main>;
 let rows:any[]=[]; let error="";
 try {
  const result=await supabaseAdmin().rpc("admin_get_votes",{p_password:params.key});
  if(result.error) throw result.error;
  const payload=result.data;
  rows=Array.isArray(payload)?payload:(typeof payload==="string"?JSON.parse(payload):[]);
  if(!Array.isArray(rows)) throw new Error("Unexpected admin_get_votes response format");
 } catch(e) {console.error("Admin results error:",e);error="Үр дүн уншихад алдаа гарлаа. Тохиргоог шалгана уу.";}
 return <main><div className="hero"><h1>📊 Саналын үр дүн</h1><p>Нийт санал: {rows.length}</p></div>
 {error&&<p className="error">{error}</p>}
 {nominations.map((q,i)=>{const counts:Record<string,number>={};rows.forEach(r=>{const p=r.answers?.[i];if(p)counts[p]=(counts[p]||0)+1;});
 return <section className="panel" key={q}><h3>{q}</h3>{Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([p,n])=><div className="row" key={p}><span>{p}</span><strong>{n} санал</strong></div>)}{!Object.keys(counts).length&&<p className="small">Одоогоор санал алга.</p>}</section>;})}
 <section className="panel"><h3>Бүртгэгдсэн саналууд</h3><table><thead><tr><th>Санал</th><th>Илгээсэн</th></tr></thead><tbody>{rows.map((r,i)=><tr key={i}><td>{String(r.voter_name||"").startsWith("Нууц санал")?"Нууц санал":r.voter_name}</td><td>{new Date(r.created_at).toLocaleString("mn-MN")}</td></tr>)}</tbody></table></section>
 </main>;
}
