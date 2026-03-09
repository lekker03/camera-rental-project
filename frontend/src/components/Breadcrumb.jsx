//Breadcrumb.jsx
import React from "react";
import { font, C } from "../styles";

export default function Breadcrumb({ items = [], onNav }) {
  if (!items || items.length === 0) return null;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        marginBottom: 28,
        fontSize: 14,
        fontFamily: font,
        flexWrap: "wrap"
      }}
    >
      {items.map((item, i) => (
        <span key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {i > 0 && <span style={{ color: "rgba(255,255,255,0.3)" }}>›</span>}
          <span
            onClick={() => item.page && onNav && onNav(item.page, item.data || {})}
            style={{
              cursor: item.page ? "pointer" : "default",
              color: item.page ? (C?.muted || "rgba(255,255,255,0.6)") : "#fff",
              fontWeight: i === items.length - 1 ? 700 : 400,
              transition: "color 0.2s"
            }}
            onMouseEnter={(e) => item.page && (e.target.style.color = "#fff")}
            onMouseLeave={(e) => item.page && (e.target.style.color = C?.muted || "rgba(255,255,255,0.6)")}
          >
            {item.label}
          </span>
        </span>
      ))}
    </div>
  );
}