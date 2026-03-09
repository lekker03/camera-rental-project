// DatePicker.jsx
import axios from "axios";
import { useState, useEffect } from "react";
import { font, C, S } from "../styles";
import Breadcrumb from "../components/Breadcrumb";
import Footer from "../components/Footer";
import { ChevronLeft, ChevronRight, Plus, Minus, Store } from "lucide-react";

const DAYS_HDR   = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS_NAME = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

export default function DatePicker({ camera, onNav }) {
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear,  setViewYear]  = useState(today.getFullYear());
  const [startDate, setStartDate] = useState(null);
  const [endDate,   setEndDate]   = useState(null);
  const [qty,       setQty]       = useState(1); 

  useEffect(() => {
    if (camera) {
      console.log(`[DatePicker] Loaded Camera: ${camera.name} | Price: ${camera.price} | Stock: ${camera.available}`);
    }
  }, [camera]);

  if (!camera) return <div style={S?.page || { padding: 40 }}><p>ไม่พบข้อมูลกล้อง</p></div>;

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDay     = new Date(viewYear, viewMonth, 1).getDay();

  const fmt = (d) =>
    d ? `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}` : "";
  const dbFmt = (d) => 
    d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : "";
  
  const days  = endDate ? Math.ceil((endDate - startDate) / 86400000) : 0;
  const total = days * camera.price * qty; 

  const handleDay = (day) => {
    const clicked = new Date(viewYear, viewMonth, day);
    const checkToday = new Date();
    checkToday.setHours(0,0,0,0);
    if (clicked < checkToday) return; 

    if (!startDate || (startDate && endDate)) { 
        setStartDate(clicked); 
        setEndDate(null); 
        console.log(`[Calendar] Set Start Date: ${fmt(clicked)}`);
    }
    else if (clicked < startDate) { 
        setStartDate(clicked); 
        setEndDate(null); 
        console.log(`[Calendar] Reset Start Date: ${fmt(clicked)} (Clicked date is before start)`);
    }
    else {
        setEndDate(clicked);
        console.log(`[Calendar] Set End Date: ${fmt(clicked)} | Total Days: ${Math.ceil((clicked - startDate) / 86400000)}`);
    }
  };

  const isStart   = (day) => startDate && new Date(viewYear, viewMonth, day).toDateString() === startDate.toDateString();
  const isEnd     = (day) => endDate   && new Date(viewYear, viewMonth, day).toDateString() === endDate.toDateString();
  const isInRange = (day) => {
    if (!startDate || !endDate) return false;
    const d = new Date(viewYear, viewMonth, day);
    return d > startDate && d < endDate;
  };

  const addToCart = async () => {
    console.log(`[Add to Cart Attempt] Camera ID: ${camera.id} | Qty: ${qty}`);
    
    if (!startDate || !endDate) {
      console.warn("[Validation] User did not select start and end dates.");
      alert("กรุณาเลือกวันรับกล้องและวันคืนกล้องครับ");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.warn("[Auth] No token found. Redirecting to login.");
        alert("กรุณาเข้าสู่ระบบก่อนจองคิวครับ");
        onNav("login");
        return;
      }

      const apiUrl = import.meta.env.VITE_API_URL;
      const payload = {
        camera_id: camera.id,
        quantity: qty,
        start_date: dbFmt(startDate), 
        end_date: dbFmt(endDate)
      };

      console.log("[API Request] POST /carts with payload:", payload);

      await axios.post(`${apiUrl}/carts`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log("[Success] Item added to cart successfully.");
      alert("เพิ่มลงรถเข็นสำเร็จ! สามารถไปชำระเงินเพื่อยืนยันคิวได้เลยครับ");
      onNav("cart");

    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message;
      console.error(`[API Error] POST /carts failed: ${errorMsg}`);
      alert("ไม่สามารถจองคิวได้: " + errorMsg);
    }
  };

  return (
    <div style={{ background: C?.bg || "#1e2032", fontFamily: font, color: "#fff", display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <style>{`
        .datepicker-page { padding: 40px 60px; max-width: 1400px; margin: 0 auto; width: 100%; flex: 1; }
        .datepicker-layout { display: flex; gap: 40px; align-items: flex-start; justify-content: center; }
        .qty-btn { background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: #fff; width: 32px; height: 32px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: 0.2s; }
        .qty-btn:hover:not(:disabled) { background: rgba(255,255,255,0.2); }
        .qty-btn:disabled { opacity: 0.3; cursor: not-allowed; }
        
        @media (max-width: 1100px) {
          .datepicker-page { padding: 30px 20px; }
          .datepicker-layout { flex-direction: column; align-items: center; }
        }
      `}</style>

      <div className="datepicker-page">
        <Breadcrumb
          items={[
            { label: "หน้าหลัก",          page: "home"       },
            { label: "รายการกล้อง",       page: "products"   },
            { label: "รายละเอียดกล้อง",   page: "detail",  data: { camera } },
            { label: "จองคิวรับกล้อง" },
          ]}
          onNav={onNav}
        />

        <div className="datepicker-layout">
          <div style={{ width: 320, flexShrink: 0 }}>
            <div style={{ background: "#fff", borderRadius: 16, padding: 0, height: 260, boxShadow: "0 10px 30px rgba(0,0,0,0.2)", marginBottom: 20, overflow: "hidden" }}>
              <img src={camera.img} alt={camera.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 10px", color: "#fff", lineHeight: 1.3 }}>{camera.name}</h2>
            <div style={{ fontSize: 13, color: camera.available > 0 ? "#6dffa3" : "#ff6b6b", marginBottom: 16, fontWeight: 700 }}>
              {camera.available > 0 ? `เหลือว่างให้จอง: ${camera.available} ตัว` : "คิวเต็มชั่วคราว"}
            </div>
            <div style={{ background: "rgba(255,255,255,0.05)", padding: "16px 20px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)" }}>
              <div style={{ fontSize: 14, color: "rgba(255,255,255,0.6)", marginBottom: 12 }}>จำนวนที่ต้องการจอง</div>
              <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
                <button className="qty-btn" onClick={() => {
                  setQty(Math.max(1, qty - 1));
                  console.log(`[Quantity] Decreased to: ${Math.max(1, qty - 1)}`);
                }} disabled={qty <= 1}><Minus size={16} /></button>
                <span style={{ fontSize: 18, fontWeight: 700, minWidth: 20, textAlign: "center" }}>{qty}</span>
                <button className="qty-btn" onClick={() => {
                    setQty(Math.min(camera.available, qty + 1));
                    console.log(`[Quantity] Increased to: ${Math.min(camera.available, qty + 1)}`);
                }} disabled={qty >= camera.available}><Plus size={16} /></button>
              </div>
            </div>
          </div>

          <div style={{ background: "#fff", borderRadius: 16, padding: 28, color: "#222", minWidth: 320, maxWidth: 400, width: "100%", boxShadow: "0 4px 24px rgba(0,0,0,0.15)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <button onClick={() => { if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); } else setViewMonth((m) => m - 1); }} style={{ background: "none", border: "none", cursor: "pointer" }}><ChevronLeft size={20} color="#555" /></button>
              <div style={{ display: "flex", gap: 8 }}>
                <select value={viewMonth} onChange={(e) => setViewMonth(+e.target.value)} style={{ border: "1px solid #ddd", borderRadius: 6, padding: "6px 8px", fontSize: 13, outline: "none", fontFamily: font }}>
                  {MONTHS_NAME.map((m, i) => <option key={i} value={i}>{m.slice(0, 3)}</option>)}
                </select>
                <select value={viewYear} onChange={(e) => setViewYear(+e.target.value)} style={{ border: "1px solid #ddd", borderRadius: 6, padding: "6px 8px", fontSize: 13, outline: "none", fontFamily: font }}>
                  {Array.from({ length: 5 }, (_, i) => today.getFullYear() + i).map((y) => (<option key={y} value={y}>{y}</option>))}
                </select>
              </div>
              <button onClick={() => { if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); } else setViewMonth((m) => m + 1); }} style={{ background: "none", border: "none", cursor: "pointer" }}><ChevronRight size={20} color="#555" /></button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginBottom: 8 }}>{DAYS_HDR.map((d) => (<div key={d} style={{ textAlign: "center", fontSize: 12, color: "#999", fontWeight: 600, padding: "4px 0" }}>{d}</div>))}</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
              {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                const s = isStart(day), e = isEnd(day), r = isInRange(day);
                const isPast = new Date(viewYear, viewMonth, day) < new Date().setHours(0,0,0,0);
                return (
                  <div key={day} onClick={() => !isPast && handleDay(day)} style={{ textAlign: "center", padding: "8px 0", borderRadius: 8, fontSize: 14, cursor: isPast ? "default" : "pointer", opacity: isPast ? 0.3 : 1, fontWeight: (s || e) ? 700 : 400, background: (s || e) ? (C?.accent || "#6d6fff") : r ? "rgba(109,111,255,0.15)" : "transparent", color: (s || e) ? "#fff" : r ? (C?.accent || "#6d6fff") : "#333", transition: "all 0.1s" }}>{day}</div>
                );
              })}
            </div>
          </div>

          <div style={{ ...(S?.card || { background: "rgba(255,255,255,0.05)", borderRadius: 16, padding: 24 }), minWidth: 300, width: "100%", maxWidth: 400 }}>
            {startDate && endDate ? (
              <>
                <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>สรุปการจองคิว</div>
                <div style={{ background: "rgba(52, 211, 153, 0.1)", border: "1px solid rgba(52, 211, 153, 0.3)", padding: 12, borderRadius: 8, display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                  <Store size={18} color="#34d399" />
                  <span style={{ fontSize: 13, color: "#34d399", fontWeight: 700 }}>ลูกค้ามารับกล้องที่หน้าร้าน</span>
                </div>
                <div style={{ fontSize: 14, color: "rgba(255,255,255,0.6)", marginBottom: 8, display: "flex", justifyContent: "space-between" }}><span>ระยะเวลาจอง:</span> <span style={{ color: "#fff", fontWeight: 600 }}>{days} วัน</span></div>
                <div style={{ fontSize: 14, color: "rgba(255,255,255,0.6)", marginBottom: 8, display: "flex", justifyContent: "space-between" }}><span>จำนวนกล้อง:</span> <span style={{ color: "#fff", fontWeight: 600 }}>{qty} ตัว</span></div>
                <div style={{ fontSize: 14, color: "rgba(255,255,255,0.6)", marginBottom: 8, display: "flex", justifyContent: "space-between" }}><span>วันรับ - วันคืน:</span> <span style={{ color: "#fff", fontWeight: 600, fontSize: 12 }}>{fmt(startDate)} - {fmt(endDate)}</span></div>
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.2)", paddingTop: 16, marginTop: 16, marginBottom: 20 }}>
                  <div style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", marginBottom: 4 }}>ยอดชำระมัดจำคิว</div>
                  <div style={{ fontSize: 32, fontWeight: 800, color: C?.accent || "#6d6fff" }}>฿{total.toLocaleString()}</div>
                </div>
                <button onClick={addToCart} disabled={camera.available < 1} style={{ ...(S?.primaryBtn || { background: "#6d6fff", color: "#fff", border: "none" }), width: "100%", borderRadius: 12, padding: "14px", cursor: camera.available < 1 ? "not-allowed" : "pointer", fontFamily: font, fontWeight: 700, fontSize: 16, opacity: camera.available < 1 ? 0.5 : 1 }}>{camera.available > 0 ? "เพิ่มลงรถเข็น" : "สินค้าไม่ว่าง"}</button>
              </>
            ) : (
              <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, textAlign: "center", padding: "40px 0" }}>กรุณาเลือก <b>วันรับกล้อง</b><br />และ <b>วันคืนกล้อง</b> บนปฏิทิน</div>
            )}
          </div>
        </div>
      </div>
      <div style={{ marginTop: "auto" }}><Footer /></div>
    </div>
  );
}