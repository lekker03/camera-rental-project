//ProductDetail.jsx
import React, { useState } from "react";
import { Heart, ShoppingCart, CheckCircle, Store } from "lucide-react";
import { font, C, S } from "../styles";
import Breadcrumb from "../components/Breadcrumb";
import Footer from "../components/Footer";

export default function ProductDetail({ camera, onNav, setCartItems, favorites = [], setFavorites }) {
  const [selImg, setSelImg] = useState(0);
  const [qty, setQty]       = useState(1);
  const [popup, setPopup]   = useState({ show: false, message: "" });

  if (!camera) {
    return (
      <div style={{ ...S?.page, padding: 40, textAlign: "center", color: "#fff", fontFamily: font }}>
        <p style={{ fontSize: 18, marginBottom: 20 }}>ไม่พบข้อมูลกล้อง</p>
        <button style={{ ...(S?.primaryBtn || { background: "#6d6fff", color: "#fff", border: "none", padding: "10px 20px", borderRadius: 8 }), cursor: "pointer" }} onClick={() => onNav("products")}>กลับไปหน้ารายการกล้อง</button>
      </div>
    );
  }

  const images = [camera.img].filter(Boolean);

  const showAlert = (message) => {
    setPopup({ show: true, message });
    setTimeout(() => setPopup({ show: false, message: "" }), 2500);
  };

  // 🌟 ฟังก์ชันสำหรับปุ่ม "เพิ่มลงรถเข็น"
  const addToCart = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("กรุณาเข้าสู่ระบบก่อนทำรายการ");
      onNav("login");
      return;
    }

    // แจ้งเตือนแล้วพาไปหน้าเลือกวัน
    showAlert("กรุณาเลือกวันจองคิวก่อนเพิ่มลงรถเข็น");
    setTimeout(() => {
      onNav("datepicker", { camera });
    }, 1500);
  };

  const isFavorite = favorites.some((f) => f.name === camera.name);

  const toggleFavorite = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("กรุณาเข้าสู่ระบบก่อนเพิ่มรายการโปรด");
      onNav("login");
      return;
    }

    if (!setFavorites) return;
    if (isFavorite) {
      setFavorites((prev) => prev.filter((f) => f.name !== camera.name));
      showAlert("ลบออกจากรายการโปรดสำเร็จ");
    } else {
      setFavorites((prev) => [...prev, camera]);
      showAlert("เพิ่มลงในรายการโปรดสำเร็จ");
    }
  };

  return (
    <div style={{ background: C?.bg || "#1e2032", fontFamily: font, color: "#fff", display: "flex", flexDirection: "column", minHeight: "100vh", position: "relative" }}>
      
      {/* ---------------- Popup แจ้งเตือน ---------------- */}
      {popup.show && (
        <div style={{
          position: "fixed", top: 80, left: "50%", transform: "translateX(-50%)", zIndex: 9999,
          background: "linear-gradient(to right, #1f2b2e, #263638)",
          border: "1px solid #34d399", 
          backdropFilter: "blur(12px)", 
          padding: "12px 24px",
          borderRadius: "40px",
          display: "flex", alignItems: "center", justifyContent: "flex-start", gap: 12,
          boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
          color: "#fff",
          animation: "alertSlideIn 0.3s ease-out forwards"
        }}>
          <CheckCircle size={22} color="#34d399" style={{ flexShrink: 0 }} />
          <div style={{ fontWeight: 600, fontSize: 15, textAlign: "left" }}>{popup.message}</div>
          <style>{`@keyframes alertSlideIn { from { opacity: 0; transform: translate(-50%, -20px); } to { opacity: 1; transform: translate(-50%, 0); } }`}</style>
        </div>
      )}

      <style>{`
        .detail-page { padding: 40px 60px; max-width: 1400px; margin: 0 auto; width: 100%; flex: 1; }
        .detail-layout { display: flex; gap: 48px; align-items: flex-start; }
        .gallery-container { display: flex; gap: 16px; flex-shrink: 0; }
        .thumbnail-list { display: flex; flexDirection: column; gap: 10px; }
        .main-image-box { width: 400px; height: 380px; background: #fff; border-radius: 16px; overflow: hidden; display: flex; align-items: center; justify-content: center; box-sizing: border-box; }
        .info-container { flex: 1; min-width: 0; }
        
        @media (max-width: 992px) {
          .detail-page { padding: 30px 20px; }
          .detail-layout { flex-direction: column; }
          .gallery-container { width: 100%; flex-direction: column-reverse; align-items: center; }
          .thumbnail-list { flex-direction: row; justify-content: center; }
          .main-image-box { width: 100%; max-width: 500px; height: auto; aspect-ratio: 1/1; }
          .action-buttons { flex-direction: column; }
          .action-buttons button { width: 100%; justify-content: center; }
        }
      `}</style>

      <div className="detail-page">
        <Breadcrumb
          items={[
            { label: "หน้าหลัก",       page: "home"     },
            { label: "รายการกล้อง",    page: "products" },
            { label: "รายละเอียดกล้อง" },
          ]}
          onNav={onNav}
        />

        <div className="detail-layout">
          {/* Images */}
          <div className="gallery-container">
            <div className="thumbnail-list">
              {images.map((img, i) => (
                <div
                  key={i}
                  onClick={() => setSelImg(i)}
                  style={{
                    width: 80, height: 80, background: "#fff", borderRadius: 12, overflow: "hidden", cursor: "pointer",
                    border: `2px solid ${selImg === i ? (C?.accent || "#6d6fff") : "transparent"}`,
                    display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box",
                  }}
                >
                  <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              ))}
            </div>

            <div className="main-image-box">
              <img src={images[selImg]} alt={camera.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          </div>

          {/* Info */}
          <div className="info-container">
            <div
              style={{
                fontSize: 12, color: C?.accent || "#6d6fff", fontWeight: 600, marginBottom: 8,
                background: "rgba(109,111,255,0.15)", display: "inline-block", padding: "6px 14px", borderRadius: 20,
              }}
            >
              {camera.type === "digital" ? "กล้องดิจิตอล" : "กล้องฟิล์ม"}
            </div>

            <h1 style={{ fontSize: 36, fontWeight: 800, margin: "12px 0", color: "#fff", lineHeight: 1.3 }}>
              {camera.name}
            </h1>

            <div style={{ fontSize: 15, color: camera.available > 0 ? "#6dffa3" : "#ff6b6b", marginBottom: 24, fontWeight: 600 }}>
              ● {camera.available > 0 ? `ว่าง ${camera.available} ตัว` : "คิวเต็มชั่วคราว"}
            </div>

            <div style={{ fontSize: 48, fontWeight: 800, color: "#fff", marginBottom: 28 }}>
              ฿ {camera.price.toLocaleString()}
              <span style={{ fontSize: 18, fontWeight: 400, color: C?.muted || "rgba(255,255,255,0.6)", marginLeft: 8 }}>/ วัน</span>
            </div>

            <div style={{ display: "flex", gap: 24, alignItems: "center", marginBottom: 28, fontSize: 15, background: "rgba(52, 211, 153, 0.1)", border: "1px solid rgba(52, 211, 153, 0.2)", padding: "16px 20px", borderRadius: 12 }}>
              <Store size={20} color="#34d399" />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ color: "#34d399", fontWeight: 700 }}>ลูกค้ามารับกล้องด้วยตนเอง</span>
                <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 13, marginTop: 4 }}>กรุณานำบัตรประชาชนตัวจริงมายืนยันที่หน้าร้าน</span>
              </div>
            </div>

            {/* Quantity */}
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 32 }}>
              <span style={{ color: C?.muted || "rgba(255,255,255,0.6)", fontSize: 15, minWidth: 70 }}>จำนวน</span>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  style={{
                    width: 38, height: 38, borderRadius: 8, border: "1px solid rgba(255,255,255,0.3)",
                    background: "rgba(255,255,255,0.1)", color: "#fff", cursor: qty <= 1 ? "not-allowed" : "pointer", fontSize: 20, fontFamily: font,
                    opacity: qty <= 1 ? 0.4 : 1
                  }}
                >
                  -
                </button>
                <span style={{ minWidth: 32, textAlign: "center", fontWeight: 700, fontSize: 18 }}>{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(camera.available, q + 1))}
                  disabled={qty >= camera.available}
                  style={{
                    width: 38, height: 38, borderRadius: 8, border: "1px solid rgba(255,255,255,0.3)",
                    background: "rgba(255,255,255,0.1)", color: "#fff", cursor: qty >= camera.available ? "not-allowed" : "pointer", fontSize: 20, fontFamily: font,
                    opacity: qty >= camera.available ? 0.4 : 1
                  }}
                >
                  +
                </button>
              </div>
            </div>

            {/* 🌟 ---------------- Buttons ---------------- 🌟 */}
            <div className="action-buttons" style={{ display: "flex", gap: 14, marginBottom: 32, flexWrap: "wrap" }}>
              
              {/* ปุ่มถูกใจ */}
              <button 
                onClick={toggleFavorite}
                style={{ 
                  ...(S?.outlineBtn || { background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,0.3)" }), 
                  borderRadius: 12, padding: "14px 20px", fontSize: 15, cursor: "pointer", fontFamily: font, display: "flex", alignItems: "center", gap: 8,
                  borderColor: isFavorite ? "#ff6b6b" : "rgba(255,255,255,0.3)",
                  color: isFavorite ? "#ff6b6b" : "#fff",
                  background: isFavorite ? "rgba(255,107,107,0.1)" : "transparent"
                }}
              >
                <Heart size={18} fill={isFavorite ? "#ff6b6b" : "none"} color={isFavorite ? "#ff6b6b" : "currentColor"} /> 
              </button>

              {/* ปุ่มเพิ่มลงตะกร้า*/}
              <button
                style={{ 
                  ...(S?.outlineBtn || { background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,0.3)" }), 
                  borderRadius: 12, padding: "14px 20px", fontSize: 15, cursor: "pointer", fontFamily: font, display: "flex", alignItems: "center", gap: 8 
                }}
                onClick={addToCart}
              >
                <ShoppingCart size={18} /> เพิ่มไปยังรถเข็น
              </button>
              
              {/* ปุ่มเลือกวันเช่า */}
              <button
                disabled={camera.available < 1}
                style={{ 
                  ...(S?.primaryBtn || { background: "#6d6fff", color: "#fff", border: "none" }), 
                  borderRadius: 12, padding: "14px 28px", fontSize: 15, cursor: camera.available < 1 ? "not-allowed" : "pointer", fontFamily: font, fontWeight: 700, flex: 1,
                  opacity: camera.available < 1 ? 0.5 : 1
                }}
                onClick={() => {
                  const token = localStorage.getItem("token");
                  if (!token) {
                    alert("กรุณาเข้าสู่ระบบก่อนเลือกวันจองคิวครับ 🔒");
                    onNav("login");
                  } else {
                    onNav("datepicker", { camera });
                  }
                }}
              >
                {camera.available > 0 ? "เลือกวันจองคิว / คำนวณราคา" : "คิวเต็มชั่วคราว"}
              </button>

            </div>

            {/* Specs */}
            <div style={{ ...(S?.card || { background: "rgba(255,255,255,0.05)", borderRadius: 16, padding: 24 }) }}>
              <div style={{ fontWeight: 700, marginBottom: 16, fontSize: 16 }}>ข้อมูลสเปค</div>
              <ul style={{ paddingLeft: 20, margin: 0 }}>
                {camera.specs.map((s, i) => (
                  <li key={i} style={{ fontSize: 14, marginBottom: 10, color: "rgba(255,255,255,0.85)", lineHeight: 1.6 }}>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div style={{ marginTop: "auto" }}><Footer /></div>
    </div>
  );
}