"use client";

import { FormEvent, useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const supabase = url && key ? createClient(url, key) : null;

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser()
      .then(({ data }) => setSignedIn(Boolean(data.user)))
      .catch(() => setSignedIn(false));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session?.user));
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (!supabase) {
        setError("ระบบยังไม่ได้ตั้งค่าการเชื่อมต่อ กรุณาติดต่อผู้ดูแลเว็บไซต์");
        return;
      }

      if (mode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim(), phone: phone.trim() },
            emailRedirectTo: `${window.location.origin}/auth`,
          },
        });
        if (authError) {
          setError(authError.message);
        } else if (data.session) {
          setSignedIn(true);
          setMessage("สมัครสมาชิกสำเร็จและเข้าสู่ระบบแล้ว");
        } else {
          setMessage("ส่งคำขอสมัครสมาชิกแล้ว กรุณาตรวจสอบอีเมลและกดลิงก์ยืนยันเพียงครั้งเดียว จากนั้นกลับมาเข้าสู่ระบบ");
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authError) {
          setError(authError.message);
        } else {
          setMessage("เข้าสู่ระบบสำเร็จ กำลังกลับไปยังหน้าหลัก...");
          window.setTimeout(() => { window.location.href = "/"; }, 700);
        }
      }
    } catch {
      setError("ไม่สามารถเชื่อมต่อระบบสมาชิกได้ในขณะนี้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง");
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    if (!supabase) return;
    setBusy(true);
    setError("");
    try {
      const { error: authError } = await supabase.auth.signOut();
      if (authError) throw authError;
      setSignedIn(false);
      setMode("signup");
      setMessage("ออกจากระบบแล้ว สามารถสมัครสมาชิกด้วยบัญชีอื่นได้");
    } catch {
      setError("ออกจากระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <nav className="navbar auth-navbar">
        <Link className="brand" href="/"><span className="brand-mark">Y</span> อยู่ดี<span className="brand-dot">.</span></Link>
        <Link className="auth-back" href="/">← กลับหน้าหลัก</Link>
      </nav>
      <section className="auth-shell">
        <div className="auth-intro">
          <span className="eyebrow">WELCOME TO YOODEE</span>
          <h1>พื้นที่เริ่มต้น<br/><em>การอยู่ที่ใช่</em></h1>
          <p>สมัครสมาชิกเพื่อเตรียมใช้งานบริการของ อยู่ดี และจัดการข้อมูลบัญชีของคุณได้สะดวกยิ่งขึ้น</p>
          <div className="auth-points"><span>✓ สมัครสมาชิกด้วยอีเมล</span><span>✓ เข้าสู่ระบบได้ทุกอุปกรณ์</span><span>✓ ข้อมูลบัญชีจัดเก็บอย่างปลอดภัย</span></div>
        </div>
        <div className="auth-card">
          {signedIn ? (
            <div className="auth-success">
              <div className="auth-success-icon">✓</div>
              <h2>คุณเข้าสู่ระบบแล้ว</h2>
              <p>บัญชีของคุณพร้อมใช้งานบน อยู่ดี</p>
              <Link className="auth-submit" href="/">กลับไปหน้าหลัก</Link>
              <button className="auth-switch" onClick={handleSignOut} disabled={busy}>
                {busy ? "กำลังดำเนินการ..." : "ออกจากระบบ / สมัครสมาชิกด้วยบัญชีอื่น"}
              </button>
            </div>
          ) : (
            <>
              <div className="auth-tabs">
                <button type="button" className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setError(""); setMessage(""); }}>เข้าสู่ระบบ</button>
                <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => { setMode("signup"); setError(""); setMessage(""); }}>สมัครสมาชิก</button>
              </div>
              <div className="auth-heading"><h2>{mode === "login" ? "ยินดีต้อนรับกลับ" : "สร้างบัญชี อยู่ดี"}</h2><p>{mode === "login" ? "กรอกข้อมูลเพื่อเข้าสู่บัญชีของคุณ" : "กรอกข้อมูลพื้นฐานเพื่อเริ่มต้นใช้งาน"}</p></div>
              <form onSubmit={handleSubmit} className="auth-form">
                {mode === "signup" && <>
                  <label>ชื่อ-นามสกุล<input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="ชื่อที่ใช้แสดงในระบบ"/></label>
                  <label>เบอร์โทรศัพท์ <span>(ไม่บังคับ)</span><input type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08X-XXX-XXXX"/></label>
                </>}
                <label>อีเมล<input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"/></label>
                <label>รหัสผ่าน<input required type="password" minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="อย่างน้อย 8 ตัวอักษร"/></label>
                {mode === "signup" && <small className="auth-hint">รหัสผ่านควรมีอย่างน้อย 8 ตัวอักษร และไม่ควรใช้ซ้ำกับบริการอื่น</small>}
                {error && <div className="auth-alert error" role="alert">{error}</div>}
                {message && <div className="auth-alert success" role="status">{message}</div>}
                <button className="auth-submit" type="submit" disabled={busy}>{busy ? "กำลังดำเนินการ..." : mode === "login" ? "เข้าสู่ระบบ →" : "สร้างบัญชี →"}</button>
              </form>
              <p className="auth-terms">การดำเนินการต่อถือว่าคุณยอมรับเงื่อนไขการใช้งานและนโยบายความเป็นส่วนตัวของเว็บไซต์</p>
            </>
          )}
        </div>
      </section>
      <footer className="auth-footer"><span>อยู่ดี · MSU Dorm Finder</span><small>ขามเรียง มหาสารคาม</small></footer>
    </main>
  );
}
