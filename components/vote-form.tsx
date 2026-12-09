"use client";
import { useMemo,useState,useEffect } from "react";
import { people,nominations } from "@/lib/data";

export default function VoteForm({person,slug}:{person:string;slug:string}) {
 const [answers,setAnswers]=useState<Record<number,string[]>>({});
 const [busy,setBusy]=useState(false);
 const [done,setDone]=useState(false);
 const [error,setError]=useState("");
 const [photoUrl,setPhotoUrl]=useState("");
 const [photoBusy,setPhotoBusy]=useState(false);
 const [photoMessage,setPhotoMessage]=useState("");
 useEffect(()=>{fetch("/api/person-photo?slug="+slug).then(r=>r.json()).then(d=>{if(d.url)setPhotoUrl(d.url);}).catch(()=>{});},[slug]);
 const completed=Object.values(answers).filter(names=>names.length>0).length;
 async function uploadMyPhoto(file?:File){
  if(!file)return;
  if(file.size>15*1024*1024){setPhotoMessage("Зургийн хэмжээ 15MB-аас бага байх ёстой.");return;}
  if(file.type && !file.type.startsWith("image/")){setPhotoMessage("Зургийн файл сонгоно уу.");return;}
  setPhotoBusy(true);setPhotoMessage("");
  try{
   let uploadFile=file;
   // Re-encode browser-decodable formats to a clean JPEG to avoid malformed
   // metadata/HEIC variants that some browsers and image processors reject.
   try{
    const bitmap=await createImageBitmap(file);
    const maxSide=2400;
    const scale=Math.min(1,maxSide/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const context=canvas.getContext("2d");
    if(!context)throw new Error("Зураг боловсруулах боломжгүй байна.");
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    bitmap.close();
    const blob=await new Promise<Blob>((resolve,reject)=>{
      canvas.toBlob(value=>value?resolve(value):reject(new Error("Зургийг хөрвүүлж чадсангүй.")),"image/jpeg",0.88);
    });
    uploadFile=new File([blob],(file.name.replace(/\\.[^.]+$/,"")||"photo")+".jpg",{type:"image/jpeg",lastModified:Date.now()});
   }catch(convertError){
    // Keep formats the browser cannot decode (for example some HEIC files);
    // the server validates their actual file signature before uploading.
    if(!file.type.startsWith("image/"))throw convertError;
   }
   if(uploadFile.size>15*1024*1024)throw new Error("Зургийн хэмжээ 15MB-аас бага байх ёстой.");
   const form=new FormData();form.append("photo",uploadFile,"photo.jpg");form.append("slug",slug);
   const res=await fetch("/api/person-photo",{method:"POST",body:form});
   const data=await res.json();if(!res.ok)throw new Error(data.error||"Upload амжилтгүй.");
   setPhotoUrl(data.url);setPhotoMessage("Таны зураг амжилттай хадгалагдлаа.");
  }catch(e){setPhotoMessage(e instanceof Error?e.message:"Зураг upload хийхэд алдаа гарлаа. JPG эсвэл PNG зураг туршаарай.");}
  finally{setPhotoBusy(false);}
 }
 async function submit(){
   setError("");
   if(nominations.every((_,i)=>!answers[i]?.length)){setError("Дор хаяж нэг номинацид хүн сонгоно уу.");return;}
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
   <section className="hero"><p className="eyebrow">THE YEAR-END CELEBRATION</p><h1>Шинэ жилийн<br/><em>номинаци</em></h1><h2 className="welcome">Сайн байна уу, {person}!</h2><p className="hero-copy">Номинаци бүрд хүссэн тооны хүн сонгож болно. Нэг хүнийг олон номинацид сонгох боломжтой.</p><div className="hero-foot"><span>🎄 2026 · ХАМТ ОЛНЫ САНАЛ АСУУЛГА</span><span>01 — 06</span></div></section>
   <section className="my-photo-upload">
    <div className="my-photo-preview">{photoUrl?<img src={photoUrl} alt={person}/>:<span>{person.slice(0,1)}</span>}</div>
    <div className="my-photo-copy"><strong>Өөрийн зургаа оруулах</strong><p>Өөрийн хүүхэд насны зургаа оруулна уу.</p>
     <label className="my-photo-button">{photoBusy?"Хадгалж байна…":photoUrl?"Зургаа солих":"Зураг upload хийх"}<input type="file" accept="image/*" disabled={photoBusy} onChange={e=>uploadMyPhoto(e.target.files?.[0])}/></label>
     {photoMessage&&<small role="status">{photoMessage}</small>}<small>JPG, PNG, WebP · 5MB хүртэл</small>
    </div>
   </section>
   <div className="progress-head"><div><span className="section-kicker">НОМИНАЦИ</span><strong>{completed}<small> / {nominations.length} сонгосон</small></strong></div><div className="progress-track"><div style={{width:(completed/nominations.length*100)+"%"}}/></div></div>
   <section className="nomination-list">{nominations.map((q,i)=>{const selected=answers[i]||[];return <article className={"nomination-card "+(selected.length?"is-complete":"")} key={q}><div className="nomination-top"><span className="nomination-number">{String(i+1).padStart(2,"0")}</span><span className="choice-state">{selected.length?`✓ ${selected.length} ХҮН СОНГОСОН`:"ХҮСЭЛТЭЭР СОНГОНО УУ"}</span></div><h2>{q}</h2><div className="people-grid">{people.map(p=><button type="button" className={"person-option "+(selected.includes(p)?"is-selected":"")} key={p} aria-pressed={selected.includes(p)} onClick={()=>{setAnswers(old=>{const next={...old};const current=next[i]||[];next[i]=current.includes(p)?current.filter(name=>name!==p):[...current,p];return next;});setError("");}}><span>{p}</span><b>✓</b></button>)}</div></article>;})}</section>
   {error&&<p className="error" role="alert">{error}</p>}
   <section className="submit-card"><div><p className="eyebrow">ТАНЫ СОНГОЛТ</p><h2>Бүгдийг сонгосон уу?</h2><p>Нэг асуултад хэд хэдэн хүнийг сонгож болно. Саналаа илгээсний дараа өөрчлөх боломжгүй.</p></div><button disabled={busy} onClick={submit}>{busy?"Илгээж байна…":"Саналаа илгээх"} <span>→</span></button></section>
   <footer className="footer"><span>✳ SUPERNOVA AWARDS 2026</span><span>ЗӨВХӨН ХАМТ ОЛНЫ ХҮРЭЭНД</span></footer>
 </main>;
}
