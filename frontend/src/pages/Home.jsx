//Home.jsx
import React from "react";
import { ChevronRight } from "lucide-react";
import { font, C, S } from "../styles";
import Footer from "../components/Footer";

// ตรวจสอบ Path รูปภาพให้ตรงกับโปรเจกต์ของคุณ
import canr6 from "../assets/images/canr6.png";
import digitalImg from "../assets/images/Digiatal.png";
import filmImg from "../assets/images/film.png";

const steps = [
  { n: 1, t: "เลือกกล้อง", d: "เลือกกล้องที่ต้องการจากรายการกล้องทั้งหมด" },
  { n: 2, t: "เลือกวันและจำนวนกล้อง", d: "กำหนดวันเริ่มต้นและสิ้นสุดการเช่า" },
  { n: 3, t: "ยืนยันและชำระเงิน", d: "ชำระเงินผ่านการโอนเงินและแนบหลักฐาน" },
  { n: 4, t: "รับกล้องและใช้งาน", d: "รับกล้องที่ร้าน CHAOCAMERA และเริ่มถ่ายภาพได้เลย" },
];

export default function Home({ onNav }) {
  // ฟังก์ชันสำหรับเลื่อนหน้าจอไปยังส่วน "วิธีการเช่า"
  const scrollToGuide = () => {
    const guideSection = document.getElementById("guide-section");
    if (guideSection) {
      guideSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div style={{ background: C.bg, minHeight: "calc(100vh - 72px)", fontFamily: font }}>
      {/* CSS สำหรับจัดการ Responsive เวลาหน้าจอเล็ก */}
      <style>{`
        .hero-wrapper { padding: 72px 80px 60px; display: flex; align-items: center; justify-content: space-between; gap: 40px; }
        .hero-text { flex: 1; max-width: 520px; z-index: 1; }
        .hero-img-box { flex: 1; display: flex; justify-content: center; align-items: center; z-index: 1; width: 100%; }
        .hero-img { width: 100%; max-width: 420px; height: auto; object-fit: contain; filter: drop-shadow(0 20px 50px rgba(0,0,0,0.5)); position: relative; }
        .btn-group { display: flex; gap: 16px; flex-wrap: wrap; }
        
        .cat-wrapper { padding: 0 80px 80px; display: flex; gap: 24px; }
        
        .guide-wrapper { padding: 80px 60px; text-align: center; }
        .steps-container { display: flex; justify-content: center; align-items: flex-start; position: relative; max-width: 900px; margin: 0 auto; gap: 20px; }
        .step-item { flex: 1; display: flex; flex-direction: column; align-items: center; z-index: 1; min-width: 180px; }
        
        /* แก้ไขเส้นให้อยู่ด้านหลังสุด (z-index: 0) */
        .step-line { position: absolute; top: 44px; left: 12%; right: 12%; height: 2px; background: rgba(255,255,255,0.2); z-index: 0; }

        @media (max-width: 992px) {
          .hero-wrapper { flex-direction: column; padding: 40px 20px; text-align: center; }
          .hero-text { display: flex; flex-direction: column; align-items: center; }
          .hero-title { font-size: 36px !important; }
          .btn-group { justify-content: center; }
          
          .cat-wrapper { flex-direction: column; padding: 0 20px 40px; }
          
          .guide-wrapper { padding: 60px 20px; }
          .steps-container { flex-direction: column; align-items: center; gap: 40px; }
          .step-line { display: none; } /* ซ่อนเส้นเวลาอยู่หน้าจอมือถือ */
        }
      `}</style>

      {/* ── ส่วนที่ 1: Hero ── */}
      <div className="hero-wrapper" style={{ minHeight: 480, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: 140, top: "50%", transform: "translateY(-50%)", width: 480, height: 480, background: "rgba(109,111,255,0.07)", borderRadius: "50%", zIndex: 0 }} />

        <div className="hero-text">
          <div style={{ display: "inline-block", background: "rgba(109,111,255,0.2)", borderRadius: 20, padding: "6px 16px", fontSize: 12, fontWeight: 600, color: C.accent || "#6d6fff", marginBottom: 20, letterSpacing: 1 }}>
            ระบบเช่ากล้องออนไลน์
          </div>

          <h1 className="hero-title" style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.3, color: "#fff", margin: "0 0 20px" }}>
            เช่ากล้องคุณภาพ<br />สำหรับทุกช่วงเวลาสำคัญ
          </h1>

          <p style={{ fontSize: 15, color: C.muted || "#aaa", maxWidth: 440, marginBottom: 36, lineHeight: 1.9 }}>
            เลือกเช่ากล้องดิจิทัลและกล้องฟิล์มได้ง่าย ๆ ผ่านระบบออนไลน์<br />
            จองสะดวก ชำระเงินปลอดภัย ติดตามสถานะได้ครบจบในที่เดียว
          </p>

          <div className="btn-group">
            <button onClick={() => onNav("products")} style={{ background: "#fff", color: "#2d3047", border: "none", borderRadius: 50, padding: "14px 40px", fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: font }}>
              เช่าตอนนี้
            </button>
            <button onClick={scrollToGuide} style={{ background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,0.4)", borderRadius: 50, padding: "14px 32px", fontSize: 16, fontWeight: 500, cursor: "pointer", fontFamily: font }}>
              วิธีการเช่า
            </button>
          </div>
        </div>

        <div className="hero-img-box">
          {/* แก้ไขเป็น justifyContent ตรงนี้ครับ (จุดที่ทำให้เกิด Error) */}
          <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
            <div style={{ position: "absolute", bottom: -20, left: "50%", transform: "translateX(-50%)", width: "80%", height: 40, background: "rgba(0,0,0,0.2)", borderRadius: "50%", filter: "blur(20px)" }} />
            <img src={canr6} alt="Canon R6" className="hero-img" />
          </div>
        </div>
      </div>

      {/* ── ส่วนที่ 2: Category Cards ── */}
      <div className="cat-wrapper">
        {[
          { label: "Digital Camera", sub: "กล้องดิจิตอล", img: digitalImg, type: "digital" },
          { label: "Film Camera", sub: "กล้องฟิล์ม", img: filmImg, type: "film" },
        ].map((c) => (
          <div
            key={c.type}
            onClick={() => onNav("products", { filterType: c.type })}
            style={{ flex: 1, background: "rgba(255,255,255,0.08)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 16, padding: "20px 28px", display: "flex", alignItems: "center", gap: 20, cursor: "pointer", transition: "background 0.2s" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.14)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.08)")}
          >
            <div style={{ width: 72, height: 72, background: "rgba(255,255,255,0.12)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <img src={c.img} alt={c.label} style={{ width: 56, height: 56, objectFit: "contain" }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 17, color: "#fff", marginBottom: 4 }}>{c.label}</div>
              <div style={{ fontSize: 13, color: C.muted || "#aaa" }}>{c.sub}</div>
            </div>
            <ChevronRight size={18} color={C.muted || "#aaa"} />
          </div>
        ))}
      </div>

      {/* ── ส่วนที่ 3: Guide (วิธีการเช่า) ── */}
      <div id="guide-section" style={{ background: C.bgAlt || "rgba(37, 17, 92, 0.2)" }}>
        <div className="guide-wrapper">
          <h2 style={{ fontSize: 40, fontWeight: 800, color: "#fff", marginBottom: 60 }}>
            วิธีการเช่ากล้อง
          </h2>

          <div className="steps-container">
            {/* เส้นเชื่อม อยู่เลเยอร์ 0 */}
            <div className="step-line" />
            
            {steps.map((s, i) => (
              <div key={i} className="step-item">
                {/* วงกลมตัวเลข ให้อยู่เลเยอร์ 1 (z-index: 1) และใส่พื้นหลังทึบเพื่อบังเส้น */}
                <div style={{ 
                  width: 90, height: 90, borderRadius: "50%", 
                  background: "#6d6fff", // ใช้สีพื้นหลังทึบ
                  border: "4px solid #373f88", // ใส่ขอบให้ดูกลืนกับพื้นหลังเว็บ
                  display: "flex", alignItems: "center", justifyContent: "center", 
                  fontSize: 32, fontWeight: 800, marginBottom: 16, 
                  boxShadow: "0 8px 30px rgba(60, 61, 80, 0.28)", color: "#fff",
                  position: "relative", zIndex: 1 
                }}>
                  {s.n}
                </div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8, color: "#fff" }}>{s.t}</div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", maxWidth: 160, lineHeight: 1.6 }}>{s.d}</div>
              </div>
            ))}
          </div>

          <button onClick={() => onNav("products")} style={{ ...(S?.primaryBtn || { background: "#6d6fff", color: "#fff", border: "none" }), marginTop: 64, borderRadius: 30, padding: "14px 40px", fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: font }}>
            เริ่มเช่าตอนนี้
          </button>
        </div>
      </div>

      <div id="footer-section" style={{ marginTop: "auto" }}>
        <Footer />
      </div>
    </div>
  );
}