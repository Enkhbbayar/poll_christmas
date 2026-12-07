"use client";

import { useMemo, useRef, useState, useEffect } from "react";

type VoteRow = { voter_name: string; created_at: string; answers: string[] };
type Props = { rows: VoteRow[]; nominations: string[]; peopleCount: number; adminKey: string; photoUrls: Record<string,string> };

const COLORS = ["#173e32", "#c79c56", "#6e9a82", "#9a744e", "#7890a4", "#b77a72"];
const PEOPLE: Record<string,{photo:string;initial:string}> = {
  "Бат": {photo:"/people/bat.jpg",initial:"Б"},
  "Болд": {photo:"/people/bold.jpg",initial:"Б"},
  "Дорж": {photo:"/people/dorj.jpg",initial:"Д"},
  "Сүх": {photo:"/people/sukh.jpg",initial:"С"},
  "Ганаа": {photo:"/people/ganaa.jpg",initial:"Г"},
  "Мөнхөө": {photo:"/people/munkhuu.jpg",initial:"М"}
};

function PersonPhoto({name,large=false,photoUrls}:{name:string;large?:boolean;photoUrls:Record<string,string>}) {
  const [failed,setFailed]=useState(false);
  const person=PEOPLE[name]||{photo:"",initial:name.slice(0,1)};
  const photo=photoUrls[name]||person.photo;
  return <div className={large?"show-photo show-photo-large":"show-photo"}>
    {!failed&&photo?<img src={photo} alt={name} onError={()=>setFailed(true)}/>:<span>{person.initial}</span>}
  </div>;
}

export default function AdminDashboard({ rows, nominations, peopleCount, adminKey, photoUrls: initialPhotoUrls }: Props) {
 const [photoUrls,setPhotoUrls]=useState(initialPhotoUrls);
 const [uploading,setUploading]=useState(false);
 const [uploadMessage,setUploadMessage]=useState("");
  const [active, setActive] = useState(0);
  const [preview, setPreview] = useState(false);
  const [slide, setSlide] = useState(0);
  const touchStart = useRef<number | null>(null);
  const data = useMemo(() => nominations.map((question, index) => {
    const counts: Record<string, number> = {};
    rows.forEach(row => { const name = row.answers?.[index]; if (name) counts[name] = (counts[name] || 0) + 1; });
    const entries = Object.entries(counts).sort((a,b) => b[1]-a[1]);
    return { question, entries, total: entries.reduce((sum, item) => sum + item[1], 0), winner: entries[0] };
  }), [rows, nominations]);
  const current = data[active];
  const turnout = peopleCount ? Math.round(rows.length / peopleCount * 100) : 0;
  const totalSlides = nominations.length + 2;
  const previewIndex = slide - 1;
  const previewQuestion = previewIndex >= 0 && previewIndex < nominations.length ? data[previewIndex] : null;

  async function uploadPersonPhoto(name:string,file?:File){
   if(!file)return;
   if(file.size>5242880){setUploadMessage("Зураг 5MB-аас бага байх ёстой.");return;}
   setUploading(true);setUploadMessage("");
   try{
    const form=new FormData();form.append("photo",file);form.append("person",name);form.append("key",adminKey);
    const response=await fetch("/api/admin/person-photo",{method:"POST",body:form});
    const result=await response.json();if(!response.ok)throw new Error(result.error||"Upload амжилтгүй.");
    setPhotoUrls((prev)=>({...prev,[name]:result.url}));setUploadMessage(name+" зургийг хадгаллаа.");
   }catch(e){setUploadMessage(e instanceof Error?e.message:"Upload алдаа.");}finally{setUploading(false);}
  }
  function change(next: number) { setActive((next + nominations.length) % nominations.length); }
  function changeSlide(next:number){setSlide(Math.max(0,Math.min(totalSlides-1,next)));}
  function openPreview(){setSlide(0);setPreview(true);}
  useEffect(()=>{
    if(!preview)return;
    const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape")setPreview(false);if(e.key==="ArrowRight")changeSlide(slide+1);if(e.key==="ArrowLeft")changeSlide(slide-1);};
    window.addEventListener("keydown",onKey);
    document.body.style.overflow="hidden";
    return ()=>{window.removeEventListener("keydown",onKey);document.body.style.overflow="";};
  },[preview,slide]);

  function saveImage() {
    const canvas = document.createElement("canvas"); canvas.width=1200; canvas.height=900;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    ctx.fillStyle="#f5f3ec";ctx.fillRect(0,0,1200,900);ctx.fillStyle="#173e32";ctx.fillRect(0,0,1200,190);
    ctx.fillStyle="#d9bd83";ctx.font="bold 24px Arial";ctx.fillText("SUPERNOVA AWARDS 2026",70,65);
    ctx.fillStyle="#fff";ctx.font="bold 46px Arial";ctx.fillText(current.question,70,130,1050);
    ctx.fillStyle="#17231f";ctx.font="bold 28px Arial";ctx.fillText("Саналын үр дүн",70,255);
    const cx=320,cy=520,radius=190;let angle=-Math.PI/2;
    current.entries.forEach(([name,count],i)=>{const slice=current.total?count/current.total*Math.PI*2:0;ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,radius,angle,angle+slice);ctx.closePath();ctx.fillStyle=COLORS[i%COLORS.length];ctx.fill();angle+=slice;});
    ctx.fillStyle="#17231f";ctx.font="bold 26px Arial";ctx.fillText(`Нийт санал: ${current.total}`,650,340);
    current.entries.forEach(([name,count],i)=>{const y=405+i*65;ctx.fillStyle=COLORS[i%COLORS.length];ctx.fillRect(650,y-22,24,24);ctx.fillStyle="#17231f";ctx.font="24px Arial";ctx.fillText(name,690,y,330);ctx.font="bold 24px Arial";ctx.fillText(`${count} санал · ${current.total?Math.round(count/current.total*100):0}%`,1030,y);});
    ctx.fillStyle="#758079";ctx.font="20px Arial";ctx.fillText("Supernova Awards 2026",70,840);
    const link=document.createElement("a");link.download=`supernova-question-${active+1}.png`;link.href=canvas.toDataURL("image/png");link.click();
  }


  return <>
  <div className="admin-dashboard">
    <section className="panel admin-photo-manager">
      <h3>Оролцогчдын зураг upload хийх</h3>
      <div className="admin-photo-grid">{Object.keys(PEOPLE).map(name=><label className="admin-photo-item" key={name}>
        <span>{name}</span><small>{photoUrls[name]?"Зураг оруулсан":"Зураг сонгох"}</small>
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={e=>uploadPersonPhoto(name,e.target.files?.[0])}/>
      </label>)}</div>{uploadMessage&&<p className="small">{uploadMessage}</p>}
    </section>
    <div className="admin-stats">
      <div className="admin-stat"><span>САНАЛ ӨГСӨН</span><strong>{rows.length}<small> / {peopleCount}</small></strong></div>
      <div className="admin-stat"><span>ИРЦ</span><strong>{turnout}%</strong><div className="admin-meter"><i style={{width:`${Math.min(turnout,100)}%`}} /></div></div>
      <div className="admin-stat"><span>АСУУЛТ</span><strong>{nominations.length}</strong></div>
    </div>
    <div className="admin-dashboard-actions"><button className="admin-preview-button" onClick={openPreview}>▶ Үр дүнг preview хийх</button></div>
    <div className="admin-question-head"><div><span className="admin-kicker">ҮР ДҮН · {active+1} / {nominations.length}</span><h2>{current.question}</h2></div><button className="admin-save" onClick={saveImage}>↓ Зураг хадгалах</button></div>
    <section className="admin-result-card" onTouchStart={e=>{touchStart.current=e.touches[0].clientX;}} onTouchEnd={e=>{if(touchStart.current===null)return;const delta=e.changedTouches[0].clientX-touchStart.current;if(Math.abs(delta)>45)change(active+(delta<0?1:-1));touchStart.current=null;}}>
      <div className="admin-chart-wrap">
        {current.total ? <svg viewBox="0 0 240 240" role="img" aria-label="Саналын хуваарилалтын pie chart">
          {(()=>{let angle=-Math.PI/2;return current.entries.map(([name,count],i)=>{const slice=count/current.total*Math.PI*2;const x1=120+105*Math.cos(angle),y1=120+105*Math.sin(angle);angle+=slice;const x2=120+105*Math.cos(angle),y2=120+105*Math.sin(angle);const large=slice>Math.PI?1:0;return <path key={name} d={`M 120 120 L ${x1} ${y1} A 105 105 0 ${large} 1 ${x2} ${y2} Z`} fill={COLORS[i%COLORS.length]} stroke="#fffefa" strokeWidth="2"/>;});})()}
          <circle cx="120" cy="120" r="54" fill="#fffefa"/><text x="120" y="114" textAnchor="middle" fontSize="12" fill="#758079">НИЙТ</text><text x="120" y="139" textAnchor="middle" fontSize="24" fontWeight="700" fill="#173e32">{current.total}</text>
        </svg> : <div className="admin-empty">Одоогоор санал алга</div>}
      </div>
      <div className="admin-legend"><h3>Саналын хуваарилалт</h3>
        {current.entries.map(([name,count],i)=><div className="admin-legend-row" key={name}><i style={{background:COLORS[i%COLORS.length]}}/><span>{name}</span><b>{count} <small>({current.total?Math.round(count/current.total*100):0}%)</small></b></div>)}
        {!current.entries.length&&<p className="small">Санал ирээгүй байна.</p>}
        {current.winner&&<div className="admin-winner"><span>🏆 ХАМГИЙН ИХ САНАЛ АВСАН</span><strong>{current.winner[0]}</strong><small>{current.winner[1]} санал · {Math.round(current.winner[1]/current.total*100)}%</small></div>}
      </div>
    </section>
    <div className="admin-navigation"><button onClick={()=>change(active-1)}>← Өмнөх</button><div className="admin-dots">{nominations.map((q,i)=><button key={q} onClick={()=>change(i)} aria-label={`${i+1}-р асуулт`} className={i===active?"selected":""}/>)}</div><button onClick={()=>change(active+1)}>Дараах →</button></div>
    <p className="admin-swipe-hint">← Асуултуудын хооронд swipe хийж шилжинэ →</p>
    <section className="panel admin-voters"><h3>Санал өгсөн оролцогчид</h3><div className="admin-voter-list">{rows.map((r,i)=><div key={i}><span>{r.voter_name}</span><small>{new Date(r.created_at).toLocaleString("mn-MN")}</small></div>)}</div></section>
  </div>

  {preview&&<div className="slideshow-overlay" role="dialog" aria-modal="true" aria-label="Supernova Awards slideshow">
    <button className="slideshow-close" onClick={()=>setPreview(false)} aria-label="Preview хаах">×</button>
    <div className="slideshow-counter">{slide+1} / {totalSlides}</div>
    <div className="slideshow-stage" onTouchStart={e=>{touchStart.current=e.touches[0].clientX;}} onTouchEnd={e=>{if(touchStart.current===null)return;const delta=e.changedTouches[0].clientX-touchStart.current;if(Math.abs(delta)>45)changeSlide(slide+(delta<0?1:-1));touchStart.current=null;}}>
      {slide===0&&<div className="slideshow-cover"><div className="slide-star">✳</div><p>THE YEAR-END CELEBRATION</p><h1>SUPERNOVA<br/><em>AWARDS</em></h1><span>2026 · ШИНЭ ЖИЛИЙН НОМИНАЦИ</span><div className="cover-line"/></div>}
      {previewQuestion&&<div className="slideshow-question">
        <div className="slide-topline">SUPERNOVA AWARDS <span>2026</span></div>
        <p className="slide-number">НОМИНАЦИ {String(previewIndex+1).padStart(2,"0")} / 06</p>
        <h1>{previewQuestion.question}</h1>
        <div className="slide-winner-area">
          {previewQuestion.winner?<><PersonPhoto name={previewQuestion.winner[0]} large photoUrls={photoUrls}/><div className="slide-winner-copy"><span>🏆 ХАМГИЙН ИХ САНАЛ АВСАН</span><strong>{previewQuestion.winner[0]}</strong><small>{previewQuestion.winner[1]} санал · {Math.round(previewQuestion.winner[1]/previewQuestion.total*100)}%</small></div></>:<div className="slide-no-votes">Одоогоор санал ирээгүй байна</div>}
        </div>
        <div className="slide-chart-section">
          <div className="slide-all-results">{previewQuestion.entries.map(([name,count],i)=><div key={name}><PersonPhoto name={name} photoUrls={photoUrls}/><span>{name}</span><b>{count}</b><i><em style={{width:`${previewQuestion.total?count/previewQuestion.total*100:0}%`,background:COLORS[i%COLORS.length]}}/></i></div>)}</div>
          <div className="slide-pie-wrap">
            {previewQuestion.total>0?<svg viewBox="0 0 240 240" role="img" aria-label="Саналын хуваарилалтын тойрог диаграм">
              {(()=>{let angle=-Math.PI/2;return previewQuestion.entries.map(([name,count],i)=>{const slice=count/previewQuestion.total*Math.PI*2;const x1=120+104*Math.cos(angle),y1=120+104*Math.sin(angle);angle+=slice;const x2=120+104*Math.cos(angle),y2=120+104*Math.sin(angle);const large=slice>Math.PI?1:0;return <path key={name} d={`M 120 120 L ${x1} ${y1} A 104 104 0 ${large} 1 ${x2} ${y2} Z`} fill={COLORS[i%COLORS.length]} stroke="#173e32" strokeWidth="2"/>;});})()}
              <circle cx="120" cy="120" r="55" fill="#173e32"/><text x="120" y="112" textAnchor="middle" fontSize="12" fill="#d9bd83">НИЙТ</text><text x="120" y="140" textAnchor="middle" fontSize="27" fontWeight="700" fill="#fff">{previewQuestion.total}</text>
            </svg>:<div className="slide-pie-empty">Санал алга</div>}
            <span>САНАЛЫН ХУВААРИЛАЛТ</span>
          </div>
        </div>
      </div>}
      {slide===totalSlides-1&&<div className="slideshow-thanks"><div className="slide-star">✳</div><p>SUPERNOVA AWARDS · 2026</p><h1>Баярлалаа!</h1><span>ШИНЭ ЖИЛИЙН БАЯРЫН МЭНД ХҮРГЭЕ</span><div className="cover-line"/></div>}
    </div>
    <div className="slideshow-controls"><button onClick={()=>changeSlide(slide-1)} disabled={slide===0}>← Өмнөх</button><div className="slideshow-dots">{Array.from({length:totalSlides},(_,i)=><button key={i} onClick={()=>changeSlide(i)} className={slide===i?"active":""} aria-label={`${i+1}-р слайд`}/>)}</div><button onClick={()=>changeSlide(slide+1)} disabled={slide===totalSlides-1}>Дараах →</button></div>
    <p className="slideshow-hint">← → товч эсвэл swipe ашиглан шилжинэ · ESC дарж хаана</p>
  </div>}
  </>;
}
