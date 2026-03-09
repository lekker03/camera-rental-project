// Register.jsx
import React, { useState } from "react";
import axios from "axios";
import { Mail, Lock, Check, AlertCircle, User, Phone } from "lucide-react";
import { font, C, S } from "../styles";
import Footer from "../components/Footer";

export default function Register({ onNav, onLogin }) {
  const [firstName, setFirstName] = useState("");
  const [lastName,  setLastName]  = useState("");
  const [phone,     setPhone]     = useState("");
  const [email,     setEmail]     = useState("");
  const [pw,        setPw]        = useState("");
  const [pw2,       setPw2]       = useState("");
  const [agreed,    setAgreed]    = useState(false);

  const firstNameOk = firstName.trim().length > 0;
  const lastNameOk  = lastName.trim().length > 0;
  const phoneOk     = /^[0-9]{10}$/.test(phone);    
  const emailOk     = email.includes("@") && email.length > 5;
  const pwOk        = pw.length >= 6 && /[A-Z]/.test(pw) && /[a-z]/.test(pw) && /[0-9]/.test(pw);
  const pw2Ok       = pw === pw2 && pw.length > 0;

  const fields = [
    { label: "ชื่อ", type: "text", val: firstName, set: setFirstName, ok: firstNameOk, err: firstName.length > 0 && !firstNameOk, placeholder: "ชื่อจริง", icon: <User size={16} color={C.muted} /> },
    { label: "นามสกุล", type: "text", val: lastName, set: setLastName, ok: lastNameOk, err: lastName.length > 0 && !lastNameOk, placeholder: "นามสกุล", icon: <User size={16} color={C.muted} /> },
    { 
      label: "เบอร์โทรศัพท์", type: "tel", val: phone, set: setPhone, 
      ok: phoneOk, err: phone.length > 0 && !phoneOk, errMsg: "กรุณากรอกตัวเลขให้ครบ 10 หลัก (ติดกัน)", 
      placeholder: "0812345678", icon: <Phone size={16} color={C.muted} /> 
    },
    { 
      label: "อีเมล", type: "email", val: email, set: setEmail, 
      ok: emailOk, err: email.length > 0 && !emailOk, errMsg: "รูปแบบอีเมลไม่ถูกต้อง", 
      placeholder: "user@example.com", icon: <Mail size={16} color={C.muted} /> 
    },
    { 
      label: "รหัสผ่าน", type: "password", val: pw, set: setPw, 
      ok: pwOk, err: pw.length > 0 && !pwOk, errMsg: "ต้องมี 6 ตัวขึ้นไป (มีพิมพ์ใหญ่, พิมพ์เล็ก, และตัวเลข)", 
      placeholder: "•••••••• (พิมพ์ใหญ่, เล็ก, ตัวเลข)", icon: <Lock size={16} color={C.muted} /> 
    },
    { 
      label: "ยืนยันรหัสผ่าน", type: "password", val: pw2, set: setPw2, 
      ok: pw2Ok, err: pw2.length > 0 && !pw2Ok, errMsg: "! รหัสผ่านไม่ตรงกัน", 
      placeholder: "••••••••", icon: <Lock size={16} color={C.muted} /> 
    },
  ];

  const isFormValid = firstNameOk && lastNameOk && phoneOk && emailOk && pwOk && pw2Ok && agreed;

  const handleRegister = async () => {
    console.log(`[Register Action] Attempting for Email: ${email}`);
    
    if (!isFormValid) {
        console.warn("[Register Error] Form validation failed");
        return;
    }

    try {
      const apiUrl = import.meta.env.VITE_API_URL;
      const payload = {
        first_name: firstName,
        last_name: lastName,
        phone_number: phone,
        email: email,
        password: pw 
      };

      const response = await axios.post(`${apiUrl}/auth/register`, payload);

      localStorage.setItem("token", response.data.token);
      console.log("[Register Success] Token saved to local storage");

      alert("สมัครสมาชิกสำเร็จ! ยินดีต้อนรับครับ 🎉");
      
      if (onLogin) onLogin();
      if (onNav) onNav("home");

    } catch (error) {
      const errorMsg = error.response?.data?.message || "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้";
      console.error(`[Register Failed] API Error: ${errorMsg}`);
      alert(errorMsg);
    }
  };

  return (
    <div style={{ background: C?.bgAlt || "#1e2032", fontFamily: font, display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px" }}>
        <div
          style={{
            width: "100%", maxWidth: 480, background: "rgba(126,134,184,0.15)", backdropFilter: "blur(20px)",
            borderRadius: 16, padding: "40px", border: "1px solid rgba(255,255,255,0.1)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)", color: "#fff",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: 2, marginBottom: 6 }}>CHAOCAMERA</div>
            <div style={{ color: C?.muted || "rgba(255,255,255,0.6)", fontSize: 14 }}>สมัครสมาชิก</div>
          </div>

          <div style={{ background: "rgba(255,255,255,0.03)", padding: 28, borderRadius: 12 }}>
            {fields.map((f) => (
              <div key={f.label} style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 13, marginBottom: 6, fontWeight: 600, color: "rgba(255,255,255,0.8)" }}>{f.label}</div>
                <div
                  style={{
                    display: "flex", alignItems: "center", background: "rgba(255,255,255,0.05)", padding: "10px 14px",
                    borderRadius: 10, border: `1px solid ${f.err ? "#ff6b6b" : f.ok ? "#6dffa3" : "rgba(255,255,255,0.1)"}`, transition: "border 0.2s",
                  }}
                >
                  {f.icon}
                  <input
                    type={f.type} placeholder={f.placeholder} value={f.val} 
                    onChange={(e) => {
                      if (f.label === "เบอร์โทรศัพท์") {
                        const onlyNums = e.target.value.replace(/[^0-9]/g, '');
                        if (onlyNums.length <= 10) f.set(onlyNums);
                      } else {
                        f.set(e.target.value);
                      }
                    }}
                    style={{ border: "none", background: "transparent", color: "#fff", outline: "none", marginLeft: 10, flex: 1, fontSize: 14, fontFamily: font }}
                  />
                  {f.ok  && <Check size={16} color="#6dffa3" />}
                  {f.err && <AlertCircle size={16} color="#ff6b6b" />}
                </div>
                {f.err && f.errMsg && (
                  <div style={{ color: "#ff6b6b", fontSize: 12, marginTop: 4 }}>{f.errMsg}</div>
                )}
              </div>
            ))}

            <label style={{ display: "flex", alignItems: "flex-start", gap: 10, fontSize: 13, color: C?.muted || "rgba(255,255,255,0.6)", cursor: "pointer", marginBottom: 4, marginTop: 20 }}>
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} style={{ marginTop: 2 }} />
              ยอมรับเงื่อนไขและนโยบายความเป็นส่วนตัวของ CHAOCAMERA
            </label>

            <button
              onClick={handleRegister} 
              disabled={!isFormValid}
              style={{
                width: "100%", padding: 14, borderRadius: 10, fontSize: 15, fontWeight: 700, marginTop: 20,
                background: "#6d6fff", color: "#fff", border: "none", cursor: isFormValid ? "pointer" : "not-allowed",
                opacity: isFormValid ? 1 : 0.5, fontFamily: font, transition: "opacity 0.2s",
              }}
            >
              สมัครสมาชิก
            </button>
          </div>

          <div style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: C?.muted || "rgba(255,255,255,0.6)" }}>
            มีบัญชีผู้ใช้แล้ว?{" "}
            <span onClick={() => onNav("login")} style={{ color: "#fff", fontWeight: 700, cursor: "pointer", textDecoration: "underline" }}>
              เข้าสู่ระบบ
            </span>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}