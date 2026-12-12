"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type AmenityLink = { amenities: { name: string; icon: string | null } | null };
type Dorm = {
  id: string; name: string; area: string; address: string; monthly_price: number;
  deposit: number | null; phone: string | null; description: string | null;
  latitude: number | null; longitude: number | null; dormitory_amenities?: AmenityLink[];
  dormitory_images?: { storage_path: string; alt_text: string | null }[];
};

const amenityNames: Record<string, string> = {
  "Wi-Fi": "Wi-Fi", "Air conditioning": "แอร์", "Parking": "ที่จอดรถ",
  "CCTV": "กล้องวงจรปิด", "Laundry": "ซักรีด", "Furnished": "เฟอร์นิเจอร์",
  "Water heater": "เครื่องทำน้ำอุ่น", "Fitness": "ฟิตเนส",
};

export default function Home() {
  const [dorms, setDorms] = useState<Dorm[]>([]);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [maxPrice, setMaxPrice] = useState(8000);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [sort, setSort] = useState("price");
  const [view, setView] = useState<"list" | "map">("list");

  useEffect(() => {
    let active = true;
    async function load() {
      const [dormResult, amenityResult] = await Promise.all([
        supabase.from("dormitories")
          .select("id,name,area,address,monthly_price,deposit,phone,description,latitude,longitude,dormitory_amenities(amenities(name,icon)),dormitory_images(storage_path,alt_text)")
          .eq("status", "approved").not("verified_at", "is", null).order("monthly_price", { ascending: true }),
        supabase.from("amenities").select("name").order("id"),
      ]);
      if (!active) return;
      if (dormResult.error) setError("ไม่สามารถโหลดรายการหอพักได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง");
      else setDorms((dormResult.data ?? []) as unknown as Dorm[]);
      if (!amenityResult.error) setAmenities((amenityResult.data ?? []).map((x) => x.name));
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const rows = dorms.filter((d) => {
      const tags = d.dormitory_amenities?.flatMap((x) => x.amenities?.name ? [x.amenities.name] : []) ?? [];
      return d.monthly_price <= maxPrice &&
        selectedAmenities.every((a) => tags.includes(a)) &&
        `${d.name} ${d.area} ${d.address}`.toLowerCase().includes(keyword.trim().toLowerCase());
    });
    return rows.sort((a, b) => sort === "price" ? a.monthly_price - b.monthly_price : sort === "price-high" ? b.monthly_price - a.monthly_price : a.name.localeCompare(b.name, "th"));
  }, [dorms, keyword, maxPrice, selectedAmenities, sort]);

  const toggleAmenity = (name: string) => setSelectedAmenities((old) => old.includes(name) ? old.filter((x) => x !== name) : [...old, name]);
  const toggleCompare = (id: string) => setCompare((old) => old.includes(id) ? old.filter((x) => x !== id) : old.length < 3 ? [...old, id] : old);
  const compared = compare.map((id) => dorms.find((d) => d.id === id)).filter((d): d is Dorm => Boolean(d));

  return <main>
    <header className="navbar">
      <Link className="brand" href="/"><span className="brand-mark">Y</span> อยู่ดี<span className="brand-dot">.</span></Link>
      <nav className="nav-links"><a href="#search">ค้นหาหอพัก</a><a href="#how">วิธีใช้งาน</a><a href="#owner">ลงประกาศหอพัก</a></nav>
      <div className="nav-actions"><Link className="nav-owner" href="/owner">พื้นที่เจ้าของหอ</Link><Link className="nav-login" href="/auth">เข้าสู่ระบบ</Link></div>
    </header>

    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><span/> MSU DORM FINDER · KHAM RIANG</div>
        <h1>พื้นที่ใหม่ของชีวิต<br/>เริ่มต้นที่ <em>อยู่ดี</em></h1>
        <p>ค้นหาหอพักรอบมหาวิทยาลัยมหาสารคาม เขตขามเรียง<br/>เปรียบเทียบราคา ทำเล และสิ่งอำนวยความสะดวกในที่เดียว</p>
        <a className="primary-btn" href="#search">ค้นหาที่พักที่ใช่ <span>↗</span></a>
        <div className="trust-row"><span className="trust-icon">✓</span><span>แสดงเฉพาะประกาศที่ผ่านการอนุมัติและยืนยันข้อมูลแล้ว</span></div>
      </div>
      <div className="hero-visual"><div className="hero-photo"/><div className="floating-card"><span className="sun-icon">⌂</span><div><b>เลือกที่พักอย่างมั่นใจ</b><small>ราคา · ทำเล · สิ่งอำนวยความสะดวก</small></div></div><div className="photo-caption">YOUR NEXT HOME, NEAR MSU.</div></div>
    </section>

    <section className="search-section" id="search">
      <div className="section-heading"><div><span className="eyebrow">FIND YOUR PLACE</span><h2>ค้นหาหอพักรอบ มมส.</h2><p>ค้นหาที่พักในเขตขามเรียง พร้อมข้อมูลที่ผ่านการตรวจสอบ</p></div><div className="result-count">{loading ? "…" : filtered.length}<small>หอพักที่ตรงกับเงื่อนไข</small></div></div>
      <div className="search-layout">
        <aside className="filters">
          <h3>ปรับการค้นหา</h3>
          <label className="field-label" htmlFor="keyword">ชื่อหอพักหรือพื้นที่</label>
          <input id="keyword" className="search-input" placeholder="ค้นหาชื่อหอพัก..." value={keyword} onChange={(e) => setKeyword(e.target.value)}/>
          <div className="filter-divider"/>
          <div className="filter-title"><b>งบประมาณต่อเดือน</b><span>ไม่เกิน ฿{maxPrice.toLocaleString()}</span></div>
          <input aria-label="งบประมาณสูงสุด" type="range" min="1500" max="12000" step="250" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))}/>
          <div className="filter-divider"/>
          <b className="filter-heading">สิ่งอำนวยความสะดวก</b>
          <div className="amenities">{amenities.map((a) => <label className="check" key={a}><input type="checkbox" checked={selectedAmenities.includes(a)} onChange={() => toggleAmenity(a)}/>{amenityNames[a] ?? a}</label>)}</div>
          <button className="clear-btn" onClick={() => { setKeyword(""); setMaxPrice(12000); setSelectedAmenities([]); }}>ล้างตัวกรอง ↺</button>
        </aside>

        <div className="results">
          <div className="results-toolbar"><span>รายการหอพักที่ยืนยันแล้ว</span><div className="toolbar-actions"><select aria-label="เรียงลำดับ" value={sort} onChange={(e) => setSort(e.target.value)}><option value="price">ราคาต่ำไปสูง</option><option value="price-high">ราคาสูงไปต่ำ</option><option value="name">ชื่อหอพัก</option></select><div className="view-switch"><button className={view === "list" ? "active" : ""} onClick={() => setView("list")}>รายการ</button><button className={view === "map" ? "active" : ""} onClick={() => setView("map")}>แผนที่</button></div></div></div>
          {view === "list" ? <div className="dorm-grid">
            {filtered.map((d) => {
              const tags = d.dormitory_amenities?.flatMap((x) => x.amenities?.name ? [x.amenities.name] : []) ?? [];
              const imagePath = d.dormitory_images?.[0]?.storage_path;
              const imageUrl = imagePath ? supabase.storage.from("dormitory-images").getPublicUrl(imagePath).data.publicUrl : "";
              return <article className="dorm-card" key={d.id}>
                <div className="dorm-image dorm-image-empty" style={imageUrl ? { backgroundImage: `linear-gradient(0deg,#0001,#0001),url("${imageUrl}")` } : undefined}><span className="image-brand">อยู่ดี <small>MSU DORM FINDER</small></span><button className={compare.includes(d.id) ? "heart selected" : "heart"} onClick={() => toggleCompare(d.id)} aria-label="เลือกเปรียบเทียบ">{compare.includes(d.id) ? "✓" : "⇄"}</button><span className="verified-pill">✓ ยืนยันแล้ว</span></div>
                <div className="dorm-info"><div className="dorm-location">⌖ {d.area || "ขามเรียง"}</div><h3>{d.name}</h3><p className="dorm-address">{d.address}</p>
                  <div className="tag-row">{tags.map((t) => <span key={t}>{amenityNames[t] ?? t}</span>)}</div>
                  <div className="card-bottom"><div><b>฿{Number(d.monthly_price).toLocaleString()}</b><small>/ เดือน{d.deposit ? ` · มัดจำ ฿${Number(d.deposit).toLocaleString()}` : ""}</small></div>{d.phone ? <a href={`tel:${d.phone}`}>โทรติดต่อ ↗</a> : <span>ติดต่อผ่านเจ้าของหอ</span>}</div>
                </div>
              </article>;
            })}
          </div> : <div className="map-panel"><div className="map-placeholder"><div className="map-label">พื้นที่ให้บริการ: ขามเรียง มหาสารคาม</div><p>แสดงตำแหน่งเมื่อประกาศมีพิกัดที่ตรวจสอบแล้ว</p><a className="map-open" href="https://www.openstreetmap.org/search?query=ขามเรียง%20มหาสารคาม" target="_blank" rel="noreferrer">เปิดแผนที่พื้นที่ ↗</a></div></div>}
          {loading && <div className="empty">กำลังโหลดข้อมูลหอพัก...</div>}
          {!loading && error && <div className="empty">{error}</div>}
          {!loading && !error && filtered.length === 0 && <div className="empty"><b>ยังไม่พบหอพักที่ตรงกับการค้นหา</b><p>ลองปรับงบประมาณหรือเอาตัวกรองบางรายการออก</p><Link href="/owner">เป็นเจ้าของหอพัก? ลงประกาศได้ที่นี่ ↗</Link></div>}
        </div>
      </div>
      {compare.length > 0 && <div className="compare-bar"><span>เปรียบเทียบ {compare.length}/3</span><div>{compared.map((d) => <b key={d.id}>{d.name}</b>)}</div><button onClick={() => setCompare([])}>ล้าง</button><button className="compare-action" onClick={() => document.getElementById("compare")?.scrollIntoView({behavior:"smooth"})}>ดูตารางเปรียบเทียบ ↓</button></div>}
    </section>

    {compared.length > 0 && <section className="compare-section" id="compare"><span className="eyebrow">COMPARE YOUR OPTIONS</span><h2>เปรียบเทียบหอพัก</h2><div className="table-wrap"><table><thead><tr><th>รายละเอียด</th>{compared.map((d) => <th key={d.id}>{d.name}</th>)}</tr></thead><tbody>
      <tr><td>ค่าเช่าต่อเดือน</td>{compared.map((d) => <td key={d.id}>฿{Number(d.monthly_price).toLocaleString()}</td>)}</tr>
      <tr><td>ค่ามัดจำ</td>{compared.map((d) => <td key={d.id}>{d.deposit ? `฿${Number(d.deposit).toLocaleString()}` : "ไม่ระบุ"}</td>)}</tr>
      <tr><td>สิ่งอำนวยความสะดวก</td>{compared.map((d) => <td key={d.id}>{d.dormitory_amenities?.map((x) => x.amenities?.name).filter(Boolean).join(", ") || "ไม่ระบุ"}</td>)}</tr>
      <tr><td>ที่อยู่</td>{compared.map((d) => <td key={d.id}>{d.address}</td>)}</tr>
      <tr><td>เบอร์ติดต่อ</td>{compared.map((d) => <td key={d.id}>{d.phone || "ไม่ระบุ"}</td>)}</tr>
    </tbody></table></div></section>}

    <section className="owner-section" id="owner"><div><span className="eyebrow">FOR DORM OWNERS</span><h2>เป็นเจ้าของหอพักใช่ไหม?</h2><p>เพิ่มโอกาสให้ผู้เช่าค้นพบที่พักของคุณ ส่งข้อมูลหอพักเพื่อเข้าสู่กระบวนการตรวจสอบก่อนเผยแพร่</p><Link className="owner-cta" href="/owner">จัดการประกาศหอพัก <span>↗</span></Link></div><div className="owner-art">⌂<span>LET YOUR PLACE<br/>BE FOUND.</span></div></section>
    <section className="how-section" id="how"><span className="eyebrow">HOW IT WORKS</span><h2>หาที่พักที่ใช่ ใน 3 ขั้นตอน</h2><div className="steps"><div><b>01</b><h3>กำหนดความต้องการ</h3><p>เลือกงบประมาณและสิ่งอำนวยความสะดวกที่เหมาะกับคุณ</p></div><div><b>02</b><h3>เปรียบเทียบตัวเลือก</h3><p>ตรวจสอบรายละเอียดและเปรียบเทียบหอพักที่ผ่านการยืนยัน</p></div><div><b>03</b><h3>ติดต่อเจ้าของหอ</h3><p>ติดต่อสอบถามรายละเอียดและนัดหมายเข้าชมห้องพัก</p></div></div></section>
    <footer><Link className="brand" href="/">อยู่ดี<span className="brand-dot">.</span></Link><span>MSU Dorm Finder · ขามเรียง มหาสารคาม</span><small>แพลตฟอร์มค้นหาหอพักสำหรับชุมชน มมส.</small></footer>
  </main>;
}
