// Login.jsx
import React, { useState } from "react";
import axios from "axios";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { font, C, S } from "../styles";
import Footer from "../components/Footer";

export default function Login({ onNav, onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);

  const handleLogin = async () => {
    console.log(`[Login Action] Attempting with Email: ${email}`);

    if (!email || !password) {
      console.warn("[Login Error] Validation Failed: Empty Fields");
      alert("กรุณากรอกอีเมลและรหัสผ่าน");
      return;
    }

    try {
      const apiUrl = import.meta.env.VITE_API_URL;
      const response = await axios.post(`${apiUrl}/auth/login`, { email, password });

      localStorage.setItem("token", response.data.token); 
      console.log("[Login Success] Token saved to local storage");

      alert("เข้าสู่ระบบสำเร็จ!");
      
      if(onLogin) onLogin();
      if(onNav) onNav("home"); 

    } catch (error) {
      const errorMsg = error.response?.data?.message || "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้";
      console.error(`[Login Failed] API Error: ${errorMsg}`);
      alert(errorMsg);
    }
  };

  return (
    <div style={{ background: C?.bgAlt || "#1e2032", fontFamily: font, display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <style>{`
        .login-wrapper { min-height: calc(100vh - 72px); display: flex; align-items: center; justify-content: center; padding: 20px; }
        .login-box { width: 100%; max-width: 460px; background: rgba(126,134,184,0.15); backdrop-filter: blur(20px); border-radius: 16px; padding: 40px; border: 1px solid rgba(255,255,255,0.1); box-shadow: 0 20px 60px rgba(0,0,0,0.3); color: #fff; }
        .input-group { display: flex; align-items: center; background: rgba(255,255,255,0.05); padding: 12px 14px; border-radius: 10px; margin-bottom: 16px; border: 1px solid rgba(255,255,255,0.1); }
        .input-field { border: none; background: transparent; color: #fff; outline: none; margin-left: 10px; flex: 1; font-size: 14px; font-family: ${font}; }
      `}</style>

      <div className="login-wrapper">
        <div className="login-box">
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: 2, marginBottom: 6 }}>CHAOCAMERA</div>
            <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 14 }}>เข้าสู่ระบบ</div>
          </div>

          <div style={{ background: "rgba(255,255,255,0.03)", padding: 28, borderRadius: 12 }}>
            <div style={{ fontSize: 13, marginBottom: 6, fontWeight: 600, color: "rgba(255,255,255,0.8)" }}>อีเมล</div>
            <div className="input-group">
              <Mail size={16} color="rgba(255,255,255,0.5)" />
              <input type="email" placeholder="user@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" />
            </div>

            <div style={{ fontSize: 13, marginBottom: 6, fontWeight: 600, color: "rgba(255,255,255,0.8)" }}>รหัสผ่าน</div>
            <div className="input-group">
              <Lock size={16} color="rgba(255,255,255,0.5)" />
              <input type={showPw ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" />
              <div onClick={() => setShowPw(!showPw)} style={{ cursor: "pointer", color: "rgba(255,255,255,0.5)", display: "flex" }}>
                {showPw ? <Eye size={16} /> : <EyeOff size={16} />}
              </div>
            </div>

            <button onClick={handleLogin} style={{ width: "100%", padding: 14, borderRadius: 10, fontSize: 15, fontWeight: 700, background: "#6d6fff", color: "#fff", border: "none", cursor: "pointer", marginTop: 10, fontFamily: font }}>
              เข้าสู่ระบบ
            </button>

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, fontSize: 13, color: "rgba(255,255,255,0.6)" }}>
              <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}><input type="checkbox" defaultChecked /> จำรหัสผ่าน</label>
              <span style={{ cursor: "pointer", transition: "color 0.2s" }} onMouseOver={(e)=>e.target.style.color="#fff"} onMouseOut={(e)=>e.target.style.color="rgba(255,255,255,0.6)"}>ลืมรหัสผ่าน?</span>
            </div>
          </div>

          <div style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "rgba(255,255,255,0.6)" }}>
            ยังไม่มีบัญชีใช่หรือไม่?{" "}
            <span onClick={() => onNav("register")} style={{ color: "#fff", fontWeight: 700, cursor: "pointer", textDecoration: "underline" }}>สมัครสมาชิก</span>
          </div>
        </div>
      </div>
      
      <div style={{ marginTop: "auto" }}><Footer /></div>
    </div>
  );
}