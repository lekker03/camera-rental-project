//CameraCard.jsx
import React from "react";
import { S, C, font } from "../styles";

export default function CameraCard({ camera, onNav }) {
  return (
    <div
      onClick={() => onNav("detail", { camera })}
      style={{
        ...(S?.card || { background: "rgba(255,255,255,0.05)", borderRadius: 16 }),
        padding: 0,
        overflow: "hidden",
        cursor: "pointer",
        transition: "transform 0.2s, box-shadow 0.2s",
        display: "flex",
        flexDirection: "column",
        height: "100%"
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-6px)";
        e.currentTarget.style.boxShadow = "0 16px 40px rgba(0,0,0,0.4)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      {/* 🌟 1. แก้ไขส่วน Image Wrapper ให้กางเต็มกรอบ */}
      <div
        style={{
          background: "#fff", // พื้นหลังสีขาว
          height: 220,
          position: "relative", // 🌟 สำคัญ: เพื่อให้ตัวอักษร Digital ลอยเทียบกับกรอบนี้
          width: "100%"
        }}
      >
        {/* 🌟 2. ป้ายบอกประเภทกล้อง (ดัน zIndex ให้สูงกว่ารูป) */}
        <div style={{ 
          position: "absolute", 
          top: 12, 
          left: 12, 
          background: "rgba(109,111,255,0.15)", 
          color: C?.accent || "#6d6fff", 
          padding: "4px 10px", 
          borderRadius: 12, 
          fontSize: 11, 
          fontWeight: 700,
          zIndex: 10 // 🌟 ป้องกันไม่ให้โดนรูปภาพบัง
        }}>
           {camera.type === "digital" ? "Digital" : "Film"}
        </div>
        
        {/* 🌟 3. แก้ไขรูปภาพให้เต็มกรอบแบบ cover */}
        <img
          src={camera.img}
          alt={camera.name}
          style={{ 
            width: "100%", 
            height: "100%", 
            objectFit: "cover", // 🌟 เปลี่ยนเป็น cover เพื่อให้รูปเต็มพื้นที่ไม่มีขอบขาว
            display: "block"
          }}
        />
      </div>

      {/* Info (ส่วนข้อมูลด้านล่างเหมือนเดิมครับ) */}
      <div style={{ padding: "18px", display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 8, color: "#fff", lineHeight: 1.4 }}>
          {camera.name}
        </div>
        
        <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 16 }}>
          <div style={{ fontWeight: 800, fontSize: 18, color: "#fff" }}>
            ฿ {camera.price.toLocaleString()}{" "}
            <span style={{ fontWeight: 400, fontSize: 13, color: C?.muted || "rgba(255,255,255,0.6)" }}>/ วัน</span>
          </div>
          <div style={{ fontSize: 12, color: camera.available > 0 ? "#6dffa3" : "#ff6b6b", fontWeight: 600 }}>
             {camera.available > 0 ? `ว่าง ${camera.available}` : "ไม่ว่าง"}
          </div>
        </div>
        
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNav("detail", { camera });
          }}
          style={{
            ...(S?.outlineBtn || { background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,0.3)" }),
            width: "100%",
            justifyContent: "center",
            fontSize: 14,
            padding: "10px 12px",
            borderRadius: 10,
            cursor: "pointer",
            fontFamily: font,
            fontWeight: 600,
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.5)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.3)"; }}
        >
          ดูรายละเอียด
        </button>
      </div>
    </div>
  );
}