"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { people } from "@/lib/data";

function displayName(slug: string) {
  return slug.split("-").map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

export default function Home() {
  const router = useRouter();
  const [selected, setSelected] = useState("");

  function enterVoting() {
    if (!selected) return;
    router.push(`/${selected}`);
  }

  return (
    <main className="welcome-shell">
      <div className="welcome-noise" aria-hidden="true" />
      <div className="welcome-orbit orbit-one" aria-hidden="true" />
      <div className="welcome-orbit orbit-two" aria-hidden="true" />
      <header className="welcome-topbar">
        <div className="welcome-brand"><span>✳</span><div>SUPERNOVA <b>AWARDS</b><small>2026 · YEAR END CELEBRATION</small></div></div>
        <span className="welcome-status"><i /> VOTING IS OPEN</span>
      </header>

      <section className="welcome-content">
        <div className="welcome-sparkle sparkle-a">✦</div>
        <div className="welcome-sparkle sparkle-b">✧</div>
        <p className="welcome-kicker">ONE TEAM. ONE UNFORGETTABLE YEAR.</p>
        <h1>Энэ жилийн<br /><em>одод</em> хэн байв?</h1>
        <p className="welcome-description">Хамт олныхоо хөгжилтэй мөчүүдийг дурсаж, Supernova Awards-ийн эзэд хэн байхыг хамтдаа тодруулаарай.</p>

        <div className="welcome-picker">
          <label htmlFor="voter-name">ӨӨРИЙН НЭРЭЭ СОНГООРОЙ</label>
          <div className="welcome-select-wrap">
            <select id="voter-name" value={selected} onChange={event => setSelected(event.target.value)}>
              <option value="">Нэрээ сонгох...</option>
              {people.map(person => <option key={person} value={person}>{displayName(person)}</option>)}
            </select>
            <span>⌄</span>
          </div>
          <button type="button" onClick={enterVoting} disabled={!selected}>Номинацид оролцох <span>↗</span></button>
          <small>Таны сонголтод зориулсан хувийн санал өгөх хуудас нээгдэнэ.</small>
        </div>
        <div className="welcome-bottom"><span>✧ LET THE STARS SHINE ✧</span><span>SEOUL STREET · SUPERNOVA TEAM</span></div>
      </section>
      <footer className="welcome-footer"><span>© SUPERNOVA AWARDS 2026</span><span>MADE FOR THE TEAM, WITH LOVE</span></footer>
    </main>
  );
}
