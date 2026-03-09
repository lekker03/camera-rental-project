import React from "react";
import { font, C, S } from "../styles";
import CameraCard from "../components/CameraCard";
import Breadcrumb from "../components/Breadcrumb";
import Footer from "../components/Footer";

export default function Favorites({ favorites = [], onNav }) {
  return (
    <div style={{ background: C?.bg || "#1e2032", fontFamily: font, color: "#fff", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <style>{`
        .fav-page { padding: 40px 60px; max-width: 1400px; margin: 0 auto; width: 100%; flex: 1; }
        .camera-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 24px; }
        
        @media (max-width: 992px) {
          .fav-page { padding: 30px 20px; }
        }
      `}</style>

      <div className="fav-page">
        <Breadcrumb
          items={[
            { label: "หน้าหลัก", page: "home" },
            { label: "รายการโปรด" }
          ]}
          onNav={onNav}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
          <h2 style={{ margin: 0, fontWeight: 800, fontSize: 26 }}>รายการโปรดของคุณ</h2>
          <span style={{ background: "rgba(255,255,255,0.1)", padding: "4px 12px", borderRadius: 20, fontSize: 14, fontWeight: 600 }}>
            {favorites.length} รายการ
          </span>
        </div>

        {favorites.length === 0 ? (
          <div style={{ textAlign: "center", padding: "100px 0", color: C?.muted || "rgba(255,255,255,0.6)", background: "rgba(255,255,255,0.02)", borderRadius: 16 }}>
            <div style={{ fontSize: 16, marginBottom: 24 }}>ยังไม่มีสินค้าในรายการโปรด</div>
            <button
              onClick={() => onNav("products")}
              style={{ ...(S?.primaryBtn || { background: "#6d6fff", color: "#fff", border: "none" }), padding: "12px 28px", borderRadius: 30, cursor: "pointer", fontFamily: font, fontWeight: 700 }}
            >
              ไปเลือกดูกล้องเลย
            </button>
          </div>
        ) : (
          <div className="camera-grid">
            {favorites.map((camera, index) => (
              // ใส่ index เข้าไปช่วยกรณีของ id ซ้ำกัน (ป้องกัน React แจ้งเตือนเรื่อง Key)
              <CameraCard key={`${camera.id || camera.name}-${index}`} camera={camera} onNav={onNav} />
            ))}
          </div>
        )}
      </div>

      <div style={{ marginTop: "auto" }}><Footer /></div>
    </div>
  );
}