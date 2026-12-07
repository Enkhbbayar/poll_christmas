"use client";
import { useMemo, useState } from "react";
import { people, nominations } from "@/lib/data";

export default function Home() {
  const [name,setName]=useState("");
  const [answers,setAnswers]=useState<Record<number,string>>({});
  const [busy,setBusy]=useState(false);
  const [done,setDone]=useState(false);
  const [error,setError]=useState("");
  const used=useMemo(()=>new Set(Object.values(answers)),[answers]);
  function choose(i:number,p:string){setAnswers(old=>({...old,[i]:p}));}
  async function submit(){
    setError("");
    if(!name.trim()){setError("Нэрээ бичнэ үү.");return;}
    if(nominations.some((_,i)=>!answers[i])){setError("Бүх номинацид хүн сонгоно уу.");return;}
    setBusy(true);
    try{
      const res=await fetch("/api/vote",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:name.trim(),answers})});
      const data=await res.json();
      if(!res.ok) throw new Error(data.error||"Санал илгээхэд алдаа гарлаа.");
      setDone(true);
    }catch(e){setError(e instanceof Error?e.message:"Алдаа гарлаа.");}
    finally{setBusy(false);}
  }
  if(done)return <main><div className="hero"><h1>Санал амжилттай бүртгэгдлээ! 🎉</h1><p>Оролцсонд баярлалаа. Үр дүнг зөвхөн зохион байгуулагч харна.</p></div></main>;
  return <main>
    <div className="hero"><h1>🎄 Шинэ жилийн номинаци</h1><p>Нэрээ бичээд номинаци бүрд тохирох нэг хүнийг сонгоорой. Нэг хүнийг хоёр удаа сонгох боломжгүй.</p></div>
    <section className="panel"><label htmlFor="voter">Таны нэр</label><input id="voter" className="field" value={name} onChange={e=>setName(e.target.value)} placeholder="Нэрээ бичнэ үү"/></section>
    {nominations.map((q,i)=>{
      const available=people.filter(p=>!used.has(p)||answers[i]===p);
      return <section className="panel" key={q}>
        <div className="row"><strong>{i+1}. {q}</strong><span className="small">{answers[i]?"Сонгосон":"Сонгоогүй"}</span></div>
        {available.map(p=><label className="option" key={p}><input type="radio" name={`q${i}`} checked={answers[i]===p} onChange={()=>choose(i,p)}/>{p}</label>)}
      </section>;
    })}
    {error&&<p className="error">{error}</p>}
    <button disabled={busy} onClick={submit}>{busy?"Илгээж байна...":"Саналаа илгээх"}</button>
    <p className="small">Туршилтын оролцогчдын нэрсийг дараа нь lib/data.ts файлаас сольж болно.</p>
  </main>;
}
