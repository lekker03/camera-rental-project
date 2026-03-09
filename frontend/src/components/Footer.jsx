//Footer.jsx
import React from "react";
import { Mail, Phone } from "lucide-react";
import { font } from "../styles";

export default function Footer() {
  return (
    <footer style={{ fontFamily: font }}>
      <style>{`
        .footer-grid {
          display: grid;
          grid-template-columns: 1fr 1px 1fr 1px 1fr;
          padding: 44px 80px;
          gap: 0;
          align-items: start;
        }
        .f-col-1 { padding-right: 60px; }
        .f-col-2 { padding: 0 60px; }
        .f-col-3 { padding-left: 60px; }
        
        /* เมื่อหน้าจอเล็กลง (แท็บเล็ต/มือถือ) ให้เรียงเป็นแนวตั้ง */
        @media (max-width: 992px) {
          .footer-grid {
            grid-template-columns: 1fr;
            padding: 40px 20px;
            gap: 30px;
            text-align: center;
          }
          .f-col-1 { padding-right: 0; }
          .f-col-2 { padding: 0; }
          .f-col-3 { padding-left: 0; display: flex; flex-direction: column; align-items: center; }
          .f-divider { display: none; } /* ซ่อนเส้นคั่นแนวตั้ง */
        }
      `}</style>

      <div
        className="footer-grid"
        style={{
          background: "linear-gradient(90deg, #3a3e6e 0%, #4a5090 50%, #5c6090 100%)",
        }}
      >
        {/* Brand */}
        <div className="f-col-1">
          <div style={{ fontWeight: 800, fontSize: 15, letterSpacing: 2, marginBottom: 16, color: "#fff", whiteSpace: "nowrap" }}>
            CHAOCAMERA
          </div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", lineHeight: 1.9, wordBreak: "keep-all" }}>
            เช่ากล้องคุณภาพ สำหรับทุกช่วงเวลาสำคัญ<br />
            บริการเช่ากล้องดิจิทัลและกล้องฟิล์มออนไลน์
          </div>
        </div>

        {/* Divider */}
        <div className="f-divider" style={{ background: "rgba(255,255,255,0.15)", height: "100%", width: 1 }} />

        {/* Support */}
        <div className="f-col-2">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, color: "#fff", whiteSpace: "nowrap" }}>Support</div>
          {["คำถามที่พบบ่อย", "เงื่อนไขการใช้งาน"].map((t) => (
            <div
              key={t}
              style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", marginBottom: 10, cursor: "pointer", whiteSpace: "nowrap" }}
            >
              {t}
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="f-divider" style={{ background: "rgba(255,255,255,0.15)", height: "100%", width: 1 }} />

        {/* Contact */}
        <div className="f-col-3">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, color: "#fff", whiteSpace: "nowrap" }}>Contact</div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 12,
              fontSize: 13,
              color: "rgba(255,255,255,0.65)",
              whiteSpace: "nowrap"
            }}
          >
            <Mail size={14} color="rgba(255,255,255,0.65)" /> chaocamera@gmail.com
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 13,
              color: "rgba(255,255,255,0.65)",
              whiteSpace: "nowrap"
            }}
          >
            <Phone size={14} color="rgba(255,255,255,0.65)" /> 012-127-1277
          </div>
        </div>
      </div>

      <div
        style={{
          background: "rgba(20,22,48,0.7)",
          textAlign: "center",
          padding: "13px",
          fontSize: 12,
          color: "rgba(255,255,255,0.45)",
        }}
      >
        Copy Right 2026 CHAOCAMERA. All rights reserved.
      </div>
    </footer>
  );
}