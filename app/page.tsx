"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

type Dorm = {
  id: string;
  name: string;
  area: string;
  address: string;
  monthly_price: number;
  deposit: number | null;
  phone: string | null;
  description: string | null;
  latitude: number | null;
  longitude: number | null;
  dormitory_amenities?: { amenities: { name: string } | null }[];
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const amenityLabels: Record<string, string> = {
  air_conditioning: "เครื่องปรับอากาศ",
  wifi: "Wi-Fi",
  parking: "ที่จอดรถ",
  furnished: "เฟอร์นิเจอร์",
  water_heater: "เครื่องทำน้ำอุ่น",
  washing_machine: "เครื่องซักผ้า",
  security: "ระบบรักษาความปลอดภัย",
};

export default function Home() {
  const [dorms, setDorms] = useState<Dorm[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [min, setMin] = useState(1500);
  const [max, setMax] = useState(8000);
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [draftMin, setDraftMin] = useState(1500);
  const [draftMax, setDraftMax] = useState(8000);
  const [draftSelected, setDraftSelected] = useState<string[]>([]);
  const [draftQuery, setDraftQuery] = useState("");
  const [compare, setCompare] = useState<string[]>([]);
  const [view, setView] = useState<"grid" | "map">("grid");

  useEffect(() => {
    let active = true;
    async function loadDormitories() {
      if (!supabase) {
        setLoadError("ยังไม่ได้ตั้งค่า Supabase สำหรับเว็บไซต์");
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("dormitories")
        .select("id,name,area,address,monthly_price,deposit,phone,description,latitude,longitude,dormitory_amenities(amenities(name))")
        .eq("status", "approved")
        .not("verified_at", "is", null)
        .order("monthly_price", { ascending: true });
      if (!active) return;
      if (error) {
        setLoadError("ไม่สามารถโหลดข้อมูลหอพักได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง");
      } else {
        setDorms((data ?? []) as unknown as Dorm[]);
      }
      setLoading(false);
    }
    loadDormitories();
    return () => { active = false; };
  }, []);

  const allAmenities = useMemo(
    () => Array.from(new Set(dorms.flatMap((d) => d.dormitory_amenities?.flatMap((x) => x.amenities?.name ? [amenityLabels[x.amenities.name] ?? x.amenities.name] : []) ?? []))).sort(),
    [dorms]
  );

  const filtered = useMemo(() => dorms.filter((d) => {
    const tags = d.dormitory_amenities?.flatMap((x) => x.amenities?.name ? [amenityLabels[x.amenities.name] ?? x.amenities.name] : []) ?? [];
    return Number(d.monthly_price) >= min && Number(d.monthly_price) <= max &&
      selected.every((tag) => tags.includes(tag)) &&
      `${d.name} ${d.area} ${d.address}`.toLowerCase().includes(query.toLowerCase());
  }), [dorms, min, max, selected, query]);

  const toggle = (tag: string) => setDraftSelected((s) => s.includes(tag) ? s.filter((x) => x !== tag) : [...s, tag]);
  const applyFilters = () => {
    setMin(draftMin);
    setMax(draftMax);
    setSelected(draftSelected);
    setQuery(draftQuery.trim());
  };
  const clearFilters = () => {
    setDraftMin(0); setDraftMax(15000); setDraftSelected([]); setDraftQuery("");
    setMin(0); setMax(15000); setSelected([]); setQuery("");
  };
  const toggleCompare = (id: string) => setCompare((c) => c.includes(id) ? c.filter((x) => x !== id) : c.length < 3 ? [...c, id] : c);
  const selectedDorms = compare.map((id) => dorms.find((d) => d.id === id)).filter((d): d is Dorm => Boolean(d));

  return <main>
    <nav className="navbar">
      <a className="brand" href="#"><span className="brand-mark">Y</span> อยู่ดี<span className="brand-dot">.</span></a>
      <div className="nav-links"><a href="#search">ค้นหาหอพัก</a><a href="#how">วิธีใช้งาน</a><a href="#owner">สำหรับเจ้าของหอ</a></div>
      <div className="nav-actions"><a className="nav-owner" href="#owner">สำหรับเจ้าของหอพัก</a><a className="nav-login" href="/auth">เข้าสู่ระบบ / สมัครสมาชิก</a></div>
    </nav>

    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><span/> MSU DORM FINDER · KHAM RIANG</div>
        <h1>เริ่มชีวิตมหาวิทยาลัย<br/>ด้วย <em>ที่พักที่ใช่</em></h1>
        <p>ค้นหาและเปรียบเทียบหอพักรอบ มมส. เขตขามเรียง<br/>ช่วยให้นิสิตและผู้ปกครองตัดสินใจได้อย่างมั่นใจ</p>
        <a className="primary-btn" href="#search">เริ่มค้นหาหอพัก <span>↗</span></a>
        <div className="trust-row"><div className="avatar-stack"><i>น</i><i>พ</i><i>ม</i></div><span>ข้อมูลประกาศที่ผ่านการอนุมัติและยืนยันแล้ว</span></div>
      </div>
      <div className="hero-visual"><div className="hero-photo"/><div className="floating-card"><span className="sun-icon">✳</span><div><b>เลือกง่ายขึ้น</b><small>ราคา · ทำเล · สิ่งอำนวยความสะดวก</small></div></div><div className="photo-caption">YOUR NEXT HOME, NEAR MSU.</div></div>
    </section>

    <section className="search-section" id="search">
      <div className="section-heading"><div><span className="eyebrow">FIND YOUR PLACE</span><h2>ค้นหาหอพักรอบ มมส.</h2><p>แสดงเฉพาะหอพักที่ผ่านการอนุมัติและยืนยันข้อมูลแล้ว</p></div><span className="result-count">{loading ? "กำลังโหลด..." : `${filtered.length} แห่ง`}<small>รายการที่ตรงกับเงื่อนไข</small></span></div>
      <div className="search-layout">
        <aside className="filters">
          <h3>ตัวกรองการค้นหา</h3>
          <label className="field-label">ชื่อหอพักหรือพื้นที่</label>
          <input className="search-input" placeholder="เช่น ขามเรียง..." value={draftQuery} onChange={(e) => setDraftQuery(e.target.value)}/>
          <div className="filter-divider"/>
          <div className="filter-title"><b>ช่วงราคา / เดือน</b><span>฿{draftMin.toLocaleString()} – ฿{draftMax.toLocaleString()}</span></div>
          <label className="field-label">ราคาต่ำสุด</label><input type="range" min="0" max="8000" step="100" value={draftMin} onChange={(e) => setDraftMin(Math.min(Number(e.target.value), draftMax))}/>
          <label className="field-label">ราคาสูงสุด</label><input type="range" min="0" max="15000" step="100" value={draftMax} onChange={(e) => setDraftMax(Math.max(Number(e.target.value), draftMin))}/>
          <div className="filter-divider"/>
          <b>สิ่งอำนวยความสะดวก</b>
          <div className="amenities">{allAmenities.map((a) => <label key={a} className="check"><input type="checkbox" checked={draftSelected.includes(a)} onChange={() => toggle(a)}/>{a}</label>)}</div>
          <small className="filter-note">เลือกได้หลายรายการ ระบบจะแสดงหอพักที่มีครบตามที่เลือก</small>
          <button className="filter-confirm" onClick={applyFilters}>ยืนยันตัวกรอง <span>→</span></button><button className="clear-btn" onClick={clearFilters}>ล้างตัวกรอง ↺</button>
        </aside>

        <div className="results">
          <div className="results-toolbar"><span>หอพักที่ผ่านการตรวจสอบ</span><div className="view-switch"><button className={view === "grid" ? "active" : ""} onClick={() => setView("grid")}>▦ รายการ</button><button className={view === "map" ? "active" : ""} onClick={() => setView("map")}>⌖ แผนที่</button></div></div>
          {view === "grid" ? <div className="dorm-grid">
            {filtered.map((d) => {
              const tags = d.dormitory_amenities?.flatMap((x) => x.amenities?.name ? [amenityLabels[x.amenities.name] ?? x.amenities.name] : []) ?? [];
              return <article className="dorm-card" key={d.id}>
                <div className="dorm-image dorm-image-empty"><span className="image-brand">อยู่ดี <small>MSU DORM FINDER</small></span><button className={compare.includes(d.id) ? "heart selected" : "heart"} onClick={() => toggleCompare(d.id)} aria-label="เลือกเปรียบเทียบ">⇄</button></div>
                <div className="dorm-info"><div className="dorm-location">⌖ {d.area || "ขามเรียง"}</div><h3>{d.name}</h3>
                  <div className="rating"><span className="verified-mark">✓</span> ผ่านการตรวจสอบแล้ว</div>
                  <p className="dorm-address">{d.address}</p>
                  <div className="tag-row">{tags.map((t) => <span key={t}>{t}</span>)}</div>
                  <div className="card-bottom"><div><b>฿{Number(d.monthly_price).toLocaleString()}</b><small>/ เดือน{d.deposit ? ` · มัดจำ ฿${Number(d.deposit).toLocaleString()}` : ""}</small></div>{d.phone ? <a href={`tel:${d.phone}`}>ติดต่อ ↗</a> : <span>ยังไม่ระบุเบอร์</span>}</div>
                </div>
              </article>;
            })}
          </div> : <div className="map-panel"><div className="map-placeholder"><div className="map-label">แผนที่หอพักที่ผ่านการยืนยัน</div><p>ระบบแผนที่รายหอพักจะเปิดใช้งานเมื่อมีข้อมูลพิกัดที่ตรวจสอบแล้ว</p><a href="https://www.openstreetmap.org/search?query=มหาวิทยาลัยมหาสารคาม%20ขามเรียง" target="_blank" rel="noreferrer" className="map-open">เปิดแผนที่พื้นที่ขามเรียง ↗</a></div></div>}
          {loading && <div className="empty">กำลังโหลดข้อมูลจากฐานข้อมูล...</div>}
          {!loading && loadError && <div className="empty">{loadError}</div>}
          {!loading && !loadError && filtered.length === 0 && <div className="empty">ยังไม่มีหอพักที่ผ่านการอนุมัติและยืนยันข้อมูลในระบบ หรือไม่พบรายการที่ตรงกับเงื่อนไข<br/>เจ้าของหอพักสามารถส่งข้อมูลเพื่อเข้าสู่กระบวนการตรวจสอบได้</div>}
          {loadError && <button className="clear-btn" onClick={() => window.location.reload()}>ลองโหลดอีกครั้ง ↻</button>}
        </div>
      </div>
      {compare.length > 0 && <div className="compare-bar"><span>เลือกเปรียบเทียบแล้ว {compare.length}/3 แห่ง</span><div>{selectedDorms.map((d) => <b key={d.id}>{d.name}</b>)}</div><button onClick={() => setCompare([])}>ล้าง</button><button className="compare-action" onClick={() => document.getElementById("compare")?.scrollIntoView({ behavior: "smooth" })}>เปรียบเทียบ ↓</button></div>}
    </section>

    {selectedDorms.length > 0 && <section className="compare-section" id="compare"><span className="eyebrow">SIDE BY SIDE</span><h2>เปรียบเทียบตัวเลือก</h2><div className="table-wrap"><table><thead><tr><th>รายละเอียด</th>{selectedDorms.map((d) => <th key={d.id}>{d.name}</th>)}</tr></thead><tbody>
      <tr><td>ค่าเช่าต่อเดือน</td>{selectedDorms.map((d) => <td key={d.id}>฿{Number(d.monthly_price).toLocaleString()}</td>)}</tr>
      <tr><td>ค่ามัดจำ</td>{selectedDorms.map((d) => <td key={d.id}>{d.deposit ? `฿${Number(d.deposit).toLocaleString()}` : "ไม่ระบุ"}</td>)}</tr>
      <tr><td>สิ่งอำนวยความสะดวก</td>{selectedDorms.map((d) => <td key={d.id}>{d.dormitory_amenities?.map((x) => x.amenities?.name ? amenityLabels[x.amenities.name] ?? x.amenities.name : "").filter(Boolean).join(", ") || "ไม่ระบุ"}</td>)}</tr>
      <tr><td>ที่อยู่</td>{selectedDorms.map((d) => <td key={d.id}>{d.address}</td>)}</tr>
    </tbody></table></div></section>}

    <section className="owner-section" id="owner"><div><span className="eyebrow">FOR DORM OWNERS</span><h2>มีหอพักใกล้ มมส. ใช่ไหม?</h2><p>ส่งข้อมูลหอพักให้ทีมงานตรวจสอบ ก่อนเผยแพร่บน อยู่ดี เพื่อให้ผู้เช่าและผู้ปกครองค้นพบที่พักของคุณได้ง่ายขึ้น</p><a className="owner-cta" href="/auth">เข้าสู่ระบบสำหรับเจ้าของหอพัก <span>↗</span></a></div><div className="owner-art">🏡<span>LET YOUR PLACE<br/>BE FOUND.</span></div></section>
    <section className="how-section" id="how"><span className="eyebrow">HOW IT WORKS</span><h2>หาหอที่ใช่ ใน 3 ขั้นตอน</h2><div className="steps"><div><b>01</b><h3>กำหนดงบประมาณ</h3><p>เลือกช่วงราคาและสิ่งอำนวยความสะดวกที่ต้องการ</p></div><div><b>02</b><h3>เปรียบเทียบทำเล</h3><p>ดูรายละเอียดและเปรียบเทียบตัวเลือกที่ผ่านการยืนยัน</p></div><div><b>03</b><h3>ติดต่อหอพัก</h3><p>ติดต่อเจ้าของหอพักเพื่อตรวจสอบข้อมูลและนัดหมาย</p></div></div></section>
    <footer><a className="brand" href="#">อยู่ดี<span className="brand-dot">.</span></a><span>MSU Dorm Finder · ขามเรียง มหาสารคาม</span><small>เผยแพร่เฉพาะรายการที่ผ่านการอนุมัติและยืนยันแล้ว</small></footer>
  </main>;
}
