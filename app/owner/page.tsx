"use client";
import { FormEvent,useEffect,useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Listing={id:string;name:string;monthly_price:number;status:string;created_at:string};
const statusText:Record<string,string>={draft:"ฉบับร่าง",pending:"รอตรวจสอบ",approved:"อนุมัติแล้ว",rejected:"ต้องแก้ไข",suspended:"ระงับประกาศ"};
export default function OwnerPage(){
 const router=useRouter();const [userId,setUserId]=useState("");const [email,setEmail]=useState("");const [listings,setListings]=useState<Listing[]>([]);const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [notice,setNotice]=useState("");
 const [form,setForm]=useState({name:"",address:"",price:"",deposit:"",phone:"",description:""});
 useEffect(()=>{let active=true;(async()=>{const {data:{user}}=await supabase.auth.getUser();if(!user){router.replace("/auth");return;}if(!active)return;setUserId(user.id);setEmail(user.email??"");const {data}=await supabase.from("dormitories").select("id,name,monthly_price,status,created_at").eq("owner_id",user.id).order("created_at",{ascending:false});if(active)setListings((data??[]) as Listing[]);setLoading(false);})();return()=>{active=false};},[router]);
 async function createListing(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!userId)return;setBusy(true);setNotice("");const {data,error}=await supabase.from("dormitories").insert({owner_id:userId,name:form.name.trim(),address:form.address.trim(),area:"Khamriang",monthly_price:Number(form.price),deposit:form.deposit?Number(form.deposit):null,phone:form.phone.trim()||null,description:form.description.trim()||null,status:"draft"}).select("id,name,monthly_price,status,created_at").single();if(error)setNotice("บันทึกไม่สำเร็จ: "+error.message);else{setListings(old=>[data as Listing,...old]);setForm({name:"",address:"",price:"",deposit:"",phone:"",description:""});setNotice("บันทึกประกาศฉบับร่างแล้ว ข้อมูลจะยังไม่แสดงต่อสาธารณะจนกว่าจะผ่านการอนุมัติ");}setBusy(false);}
 async function logout(){await supabase.auth.signOut();router.push("/");}
 return <main className="owner-page">
  <header className="navbar"><Link className="brand" href="/"><span className="brand-mark">Y</span> อยู่ดี<span className="brand-dot">.</span></Link><div className="nav-actions"><span className="nav-owner">{email}</span><button className="nav-login" onClick={logout}>ออกจากระบบ</button></div></header>
  <section className="owner-shell">
   <div className="owner-top"><div><span className="eyebrow">OWNER WORKSPACE</span><h1>จัดการหอพักของคุณ</h1><p>เพิ่มประกาศและติดตามสถานะการตรวจสอบในพื้นที่ขามเรียง</p></div><Link className="auth-back" href="/">← กลับหน้าหลัก</Link></div>
   <section className="owner-card"><h2>เพิ่มประกาศหอพัก</h2><p>ข้อมูลจะถูกบันทึกเป็นฉบับร่างก่อน และยังไม่แสดงต่อสาธารณะจนกว่าจะผ่านการอนุมัติและยืนยัน</p>
    <form className="owner-form" onSubmit={createListing}>
     <label>ชื่อหอพัก<input required maxLength={120} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="เช่น หอพักบ้านสวน"/></label>
     <label>ค่าเช่าต่อเดือน (บาท)<input required type="number" min="1" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} placeholder="3500"/></label>
     <label>ค่ามัดจำ (บาท)<input type="number" min="0" value={form.deposit} onChange={e=>setForm({...form,deposit:e.target.value})} placeholder="3500"/></label>
     <label>เบอร์ติดต่อ<input type="tel" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="08X-XXX-XXXX"/></label>
     <label className="wide">ที่อยู่ในเขตขามเรียง<input required maxLength={300} value={form.address} onChange={e=>setForm({...form,address:e.target.value})} placeholder="บ้านเลขที่ ถนน/ซอย ตำบลขามเรียง อำเภอกันทรวิชัย"/></label>
     <label className="wide">รายละเอียดเพิ่มเติม<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="รายละเอียดห้องพัก เงื่อนไข และข้อมูลที่ผู้เช่าควรทราบ"/></label>
     <button type="submit" disabled={busy}>{busy?"กำลังบันทึก...":"บันทึกประกาศฉบับร่าง →"}</button>
    </form>
    {notice&&<div className="auth-alert success" style={{marginTop:16}}>{notice}</div>}
   </section>
   <section className="owner-card"><h2>ประกาศของฉัน</h2><p>รายการทั้งหมดที่คุณส่งเข้าระบบ</p>
    {loading?<p>กำลังโหลด...</p>:listings.length===0?<div className="empty">ยังไม่มีประกาศ เริ่มต้นเพิ่มหอพักของคุณได้จากแบบฟอร์มด้านบน</div>:<div className="owner-list">{listings.map(x=><div className="owner-row" key={x.id}><div><b>{x.name}</b><small>฿{Number(x.monthly_price).toLocaleString()} / เดือน · {new Date(x.created_at).toLocaleDateString("th-TH")}</small></div><span className="status">{statusText[x.status]??x.status}</span></div>)}</div>}
   </section>
  </section>
 </main>;
}
