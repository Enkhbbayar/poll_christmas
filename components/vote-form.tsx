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
 if(done)return <main className="shell"><div className="success-screen"><div className="success-icon">✓</div><p className="eyebrow">САНАЛ АМЖИЛТТАЙ</p><h1>Баярлалаа, {person}! 🎉</h1><p>Таны санал амжилттай бүртгэгдлээ. Шинэ жилийн үдэш уулзацгаая!</p></div></main>;
 return <main className="shell">
   <header className="topbar"><div className="brand-mark">✳</div><span>SUPERNOVA AWARDS <b>2026</b></span><span className="live-pill"><i/> САНАЛ АВЧ БАЙНА</span></header>
   <section className="hero"><p className="eyebrow">THE YEAR-END CELEBRATION</p><h1>Шинэ жилийн<br/><em>номинаци</em></h1><h2 className="welcome">Сайн байна уу, {person}!</h2><p className="hero-copy">Номинаци бүрд хамгийн тохирох нэг хүний нэрийг сонгоорой. Нэг хүнийг хоёр удаа сонгох боломжгүй.</p><div className="hero-foot"><span>🎄 2026 · ХАМТ ОЛНЫ САНАЛ АСУУЛГА</span><span>01 — 06</span></div></section>
   <div className="progress-head"><div><span className="section-kicker">НОМИНАЦИ</span><strong>{completed}<small> / {nominations.length} сонгосон</small></strong></div><div className="progress-track"><div style={{width:(completed/nominations.length*100)+"%"}}/></div></div>
   <section className="nomination-list">{nominations.map((q,i)=>{const available=people.filter(p=>!used.has(p)||answers[i]===p);return <article className={"nomination-card "+(answers[i]?"is-complete":"")} key={q}><div className="nomination-top"><span className="nomination-number">{String(i+1).padStart(2,"0")}</span><span className="choice-state">{answers[i]?"✓ СОНГОСОН":"СОНГОЛТ ХИЙНЭ ҮҮ"}</span></div><h2>{q}</h2><div className="people-grid">{available.map(p=><button type="button" className={"person-option "+(answers[i]===p?"is-selected":"")} key={p} aria-pressed={answers[i]===p} onClick={()=>{setAnswers(old=>{const next={...old};if(next[i]===p)delete next[i];else next[i]=p;return next;});setError("");}}><span>{p}</span><b>✓</b></button>)}</div></article>;})}</section>
   {error&&<p className="error" role="alert">{error}</p>}
   <section className="submit-card"><div><p className="eyebrow">ТАНЫ СОНГОЛТ</p><h2>Бүгдийг сонгосон уу?</h2><p>Саналаа илгээсний дараа өөрчлөх боломжгүй.</p></div><button disabled={busy} onClick={submit}>{busy?"Илгээж байна…":"Саналаа илгээх"} <span>→</span></button></section>
   <footer className="footer"><span>✳ SUPERNOVA AWARDS 2026</span><span>ЗӨВХӨН ХАМТ ОЛНЫ ХҮРЭЭНД</span></footer>
 </main>;
}
