"use client";
import { useMemo,useState } from "react";
import { people,nominations } from "@/lib/data";

export default function VoteForm({person,slug}:{person:string;slug:string}) {
 const [answers,setAnswers]=useState<Record<number,string>>({});
 const [busy,setBusy]=useState(false);
 const [done,setDone]=useState(false);
 const [error,setError]=useState("");
 const used=useMemo(()=>new Set(Object.values(answers)),[answers]);
 const completed=Object.keys(answers).length;
 async function submit(){
   setError("");
   if(nominations.some((_,i)=>!answers[i])){setError("Бүх номинацид хүн сонгоно уу.");return;}
   setBusy(true);
   try {
     const res=await fetch("/api/vote",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({slug,answers})});
     const data=await res.json();
     if(!res.ok) throw new Error(data.error||"Санал илгээхэд алдаа гарлаа.");
     setDone(true);
   } catch(e) {setError(e instanceof Error?e.message:"Алдаа гарлаа.");}
   finally {setBusy(false);}
 }
 if(done)return <main><div className="hero"><h1>Баярлалаа, {person}! 🎉</h1><p>Таны санал амжилттай бүртгэгдлээ.</p></div></main>;
 return <main>
   <div className="hero">
     <h1>✳ SUPERNOVA AWARDS 2026</h1>
     <h2>Сайн байна уу, {person}!</h2>
     <p>Номинаци бүрд хамгийн тохирох нэг хүнийг сонгоорой. Нэг хүнийг хоёр удаа сонгох боломжгүй.</p>
   </div>
   <section className="panel"><div className="row"><strong>Таны санал</strong><span className="small">{completed} / {nominations.length} сонгосон</span></div></section>
   {nominations.map((q,i)=>{
     const available=people.filter(p=>!used.has(p)||answers[i]===p);
     return <section className="panel" key={q}>
       <div className="row"><strong>{i+1}. {q}</strong><span className="small">{answers[i]?"Сонгосон":"Сонгоогүй"}</span></div>
       <div className="people-grid">{available.map(p=><label className="option" key={p}><input type="radio" name={"q"+i} checked={answers[i]===p} onChange={()=>{setAnswers(old=>({...old,[i]:p}));setError("");}}/>{p}</label>)}</div>
     </section>;
   })}
   {error&&<p className="error" role="alert">{error}</p>}
   <button disabled={busy} onClick={submit}>{busy?"Илгээж байна…":"Саналаа илгээх"}</button>
 </main>;
}
