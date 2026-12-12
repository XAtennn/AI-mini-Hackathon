"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AuthPage() {
  const router = useRouter();
  const [mode,setMode] = useState<"login"|"signup">("login");
  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [success,setSuccess] = useState(false);
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();setBusy(true);setMessage("");setSuccess(false);
    try{
      if(mode==="signup"){
        const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{data:{display_name:name.trim()},emailRedirectTo:`${window.location.origin}/auth`}});
        if(error)throw error;
        if(data.session)router.push("/owner");
        else{setSuccess(true);setMessage("สมัครสมาชิกแล้ว กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชีก่อนเข้าสู่ระบบ");}
      }else{
        const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
        if(error)throw error;
        router.push("/owner");
      }
    }catch(err){setMessage(err instanceof Error?err.message:"เกิดข้อผิดพลาด กรุณาลองใหม่");}
    finally{setBusy(false);}
  }
  return <main className="auth-page">
    <header className="navbar auth-navbar"><Link className="brand" href="/"><span className="brand-mark">Y</span> อยู่ดี<span className="brand-dot">.</span></Link><Link className="auth-back" href="/">← กลับหน้าค้นหาหอพัก</Link></header>
    <section className="auth-shell">
      <div className="auth-intro"><span className="eyebrow">WELCOME TO YOO DEE</span><h1>พื้นที่ของคุณ<br/>เริ่มต้นได้ที่ <em>นี่</em></h1><p>เข้าสู่ระบบเพื่อจัดการประกาศหอพัก ติดตามสถานะการตรวจสอบ และดูแลข้อมูลที่พักของคุณได้ในที่เดียว</p><div className="auth-points"><span>✓ จัดการข้อมูลหอพักได้สะดวก</span><span>✓ ติดตามสถานะการอนุมัติ</span><span>✓ เชื่อมต่อกับผู้ที่กำลังมองหาที่พักรอบ มมส.</span></div></div>
      <div className="auth-card">
        <div className="auth-tabs"><button type="button" className={mode==="login"?"active":""} onClick={()=>{setMode("login");setMessage("");}}>เข้าสู่ระบบ</button><button type="button" className={mode==="signup"?"active":""} onClick={()=>{setMode("signup");setMessage("");}}>สมัครสมาชิก</button></div>
        <div className="auth-heading"><h2>{mode==="login"?"ยินดีต้อนรับกลับ":"สร้างบัญชี อยู่ดี"}</h2><p>{mode==="login"?"กรอกข้อมูลเพื่อเข้าสู่พื้นที่จัดการของคุณ":"สมัครเพื่อเริ่มจัดการประกาศหอพัก"}</p></div>
        {message&&<div className={success?"auth-alert success":"auth-alert error"} role="status">{message}</div>}
        {!success&&<form className="auth-form" onSubmit={submit}>
          {mode==="signup"&&<label>ชื่อที่ใช้แสดง<input required value={name} onChange={e=>setName(e.target.value)} placeholder="ชื่อ-นามสกุล"/></label>}
          <label>อีเมล<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
          <label>รหัสผ่าน<input required type="password" minLength={8} autoComplete={mode==="login"?"current-password":"new-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="อย่างน้อย 8 ตัวอักษร"/></label>
          {mode==="signup"&&<small className="auth-hint">ใช้รหัสผ่านที่คาดเดายากและไม่ซ้ำกับบริการอื่น</small>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy?"กำลังดำเนินการ...":mode==="login"?"เข้าสู่ระบบ →":"สร้างบัญชี →"}</button>
        </form>}
        {success&&<div className="auth-success"><div className="auth-success-icon">✓</div><h2>ตรวจสอบอีเมลของคุณ</h2><p>{message}</p><button className="auth-submit" onClick={()=>{setSuccess(false);setMode("login");setMessage("");}}>กลับไปเข้าสู่ระบบ</button></div>}
        <p className="auth-terms">ข้อมูลบัญชีใช้เพื่อให้บริการและจัดการประกาศบนแพลตฟอร์ม อยู่ดี</p>
      </div>
    </section>
    <footer className="auth-footer"><span>อยู่ดี · MSU Dorm Finder</span><span>ขามเรียง มหาสารคาม</span></footer>
  </main>;
}
