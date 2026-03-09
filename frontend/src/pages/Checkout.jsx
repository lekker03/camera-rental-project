//Checkout.jsx
import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { UploadCloud, CheckCircle, MapPin, Store, CreditCard, ShieldCheck } from "lucide-react";
import { font, C, S } from "../styles";
import Footer from "../components/Footer";

export default function Checkout({ cartItems, onNav }) {
  const [slipFile, setSlipFile] = useState(null);
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);

  // 🌟 1. ดักจับคนไม่ล็อกอิน (ถ้าไม่มี Token เด้งออกทันที)
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("กรุณาเข้าสู่ระบบก่อนทำรายการชำระเงินครับ 🔒");
      onNav("login");
      return;
    }
    // ถ้าเข้ามาหน้านี้แต่ไม่มีของในตะกร้า ให้เด้งกลับไปหน้ารถเข็น
    if (!cartItems || cartItems.length === 0) {
      onNav("cart");
    }
  }, [cartItems, onNav]);

  // คำนวณยอดรวม
  const totalItems = cartItems.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cartItems.reduce((s, i) => s + i.price * i.qty * (i.days || 1), 0);

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setSlipFile(e.target.files[0]);
    }
  };

  // 🌟 2. ฟังก์ชันยืนยันการจองและส่งข้อมูลเข้า Database
  const handleConfirmOrder = async () => {
    if (!slipFile) {
      alert("กรุณาแนบสลิปโอนเงินเพื่อยืนยันการจองคิวครับ 🧾");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const apiUrl = import.meta.env.VITE_API_URL;

      // 🌟 1. สร้าง FormData เพื่อแพ็ก "ไฟล์รูปภาพ" และ "ข้อความ" ส่งไปพร้อมกัน
      const formData = new FormData();
      formData.append("slip", slipFile); // ชื่อ "slip" ต้องตรงกับที่ Backend รับ
      formData.append("total_amount", totalPrice);

      // 🌟 2. แปลงข้อมูลตะกร้าให้ตรงกับคอลัมน์ใน Database ที่ Backend รอรับอยู่
      const formattedItems = cartItems.map(item => ({
        camera_id: item.id, // ในหน้าตะกร้าเราใช้ชื่อ id
        quantity: item.qty,
        start_date: item.startDate,
        end_date: item.endDate,
        price_per_day: item.price
      }));

      // FormData ส่งได้แค่ String เลยต้องแปลง Array เป็น JSON String
      formData.append("items", JSON.stringify(formattedItems));

      // 🌟 3. ยิง API (สังเกตว่าส่ง formData ไปเลย ไม่ใช่ orderData)
      // ใน Checkout.jsx 
      // 🌟 เปลี่ยนจาก `${apiUrl}/orders` เป็น `${apiUrl}/orders/checkout`
      await axios.post(`${apiUrl}/orders/checkout`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data"
        }
      });

      alert("จองคิวสำเร็จ! ระบบได้บันทึกข้อมูลของคุณแล้ว แอดมินจะรีบตรวจสอบสลิปครับ 🎉");
      onNav("account");

    } catch (error) {
      alert("เกิดข้อผิดพลาดในการจอง: " + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  if (!cartItems || cartItems.length === 0) return null; // กันหน้ากระพริบตอนเด้งกลับ

  return (
    <div style={{ background: C?.bg || "#1e2032", fontFamily: font, color: "#fff", display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <style>{`
        .checkout-page { padding: 40px 60px; max-width: 1200px; margin: 0 auto; width: 100%; flex: 1; }
        .checkout-layout { display: grid; grid-template-columns: 1fr 400px; gap: 32px; }
        .info-box { background: rgba(255,255,255,0.05); border-radius: 16px; padding: 24px; margin-bottom: 24px; border: 1px solid rgba(255,255,255,0.05); }
        @media (max-width: 992px) {
          .checkout-page { padding: 30px 20px; }
          .checkout-layout { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="checkout-page">
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 32 }}>
          <button onClick={() => onNav("cart")} style={{ background: "none", border: "none", color: "#fff", fontSize: 22, cursor: "pointer" }}>←</button>
          <h2 style={{ margin: 0, fontWeight: 800, fontSize: 26 }}>ชำระเงินมัดจำ / ยืนยันคิว</h2>
        </div>

        <div className="checkout-layout">
          {/* ----- ฝั่งซ้าย: ข้อมูลร้านค้าและบัญชีโอนเงิน ----- */}
          <div>
            <div className="info-box">
              <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                <Store size={20} color={C?.accent || "#6d6fff"} /> ข้อมูลการรับกล้อง (Store Pickup)
              </div>
              <div style={{ padding: 16, background: "rgba(52, 211, 153, 0.1)", borderRadius: 12, border: "1px solid rgba(52, 211, 153, 0.2)", marginBottom: 16 }}>
                <span style={{ color: "#34d399", fontWeight: 700 }}>ลูกค้าต้องมารับสินค้าด้วยตนเองที่หน้าร้าน</span>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 4 }}>กรุณาเตรียมบัตรประชาชนตัวจริง และรหัสรับสินค้า (Pickup Code) มาแสดงแก่พนักงาน</div>
              </div>
              <div style={{ fontSize: 14, color: "rgba(255,255,255,0.85)", lineHeight: 1.8 }}>
                <strong style={{ color: "#fff" }}>ร้าน CHAOCAMERA (สาขารัชดา)</strong><br />
                208/7 อาคารกรุ ทาวเวอร์ 18<br />
                ถนนรัชดาภิเษก แขวงห้วยขวาง เขตห้วยขวาง กรุงเทพฯ 10310
              </div>
            </div>

            <div className="info-box">
              <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                <CreditCard size={20} color={C?.accent || "#6d6fff"} /> ชำระเงินผ่านการโอนเงินเข้าบัญชี
              </div>

              {/* บัญชีธนาคาร */}
              <div style={{ display: "flex", alignItems: "center", gap: 16, background: "#fff", padding: 16, borderRadius: 12, color: "#222", marginBottom: 20 }}>
                <div style={{ width: 50, height: 50, background: "#113A71", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: 12 }}>
                  BBL
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 18, letterSpacing: 1 }}>123-4-56789-0</div>
                  <div style={{ fontSize: 13, color: "#666", fontWeight: 600 }}>ธนาคารกรุงเทพ | บจก. เช่ากล้องคุณภาพ</div>
                </div>
              </div>

              {/* อัปโหลดสลิป */}
              <div style={{ fontWeight: 700, marginBottom: 12 }}>แนบสลิปการโอนเงิน (บังคับ)</div>
              <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} style={{ display: "none" }} />
              <div
                onClick={() => fileInputRef.current.click()}
                style={{
                  border: `2px dashed ${slipFile ? "#34d399" : "rgba(255,255,255,0.3)"}`, borderRadius: 12, padding: "30px 20px", textAlign: "center", cursor: "pointer",
                  background: slipFile ? "rgba(52, 211, 153, 0.05)" : "rgba(0,0,0,0.1)", transition: "all 0.2s"
                }}
              >
                {slipFile ? (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                    <CheckCircle size={32} color="#34d399" />
                    <div style={{ fontWeight: 700, color: "#34d399" }}>แนบสลิปสำเร็จ</div>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)" }}>{slipFile.name}</div>
                  </div>
                ) : (
                  <>
                    <UploadCloud size={32} color="rgba(255,255,255,0.5)" style={{ marginBottom: 10 }} />
                    <div style={{ fontWeight: 600, color: "#fff" }}>คลิกเพื่ออัปโหลดสลิปโอนเงิน</div>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 4 }}>รองรับไฟล์ JPG, PNG</div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* ----- ฝั่งขวา: สรุปยอดและปุ่มยืนยัน ----- */}
          <div>
            <div style={{ ...(S?.card || { background: "rgba(255,255,255,0.05)", borderRadius: 16, padding: 24 }), position: "sticky", top: 20 }}>
              <div style={{ fontWeight: 700, marginBottom: 20, fontSize: 18 }}>สรุปการจองคิว</div>

              <div style={{ maxHeight: 250, overflowY: "auto", marginBottom: 20, paddingRight: 8 }}>
                {cartItems.map((item, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, marginBottom: 16, borderBottom: "1px solid rgba(255,255,255,0.05)", paddingBottom: 16 }}>
                    <div style={{ width: 60, height: 60, background: "#fff", borderRadius: 8, padding: 4 }}>
                      <img src={item.img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 4 }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.3 }}>{item.name}</div>
                      <div style={{ fontSize: 12, color: C?.muted || "rgba(255,255,255,0.5)", marginTop: 4 }}>{item.qty} ตัว × {item.days} วัน</div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>
                      ฿{(item.price * item.qty * item.days).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, fontSize: 14 }}>
                <span style={{ color: C?.muted || "rgba(255,255,255,0.6)" }}>จำนวนกล้องทั้งหมด</span>
                <span style={{ fontWeight: 600 }}>{totalItems} ตัว</span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 20, marginTop: 16, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.15)" }}>
                <span>ยอดที่ต้องชำระ</span>
                <span style={{ color: C?.accent || "#6d6fff" }}>฿ {totalPrice.toLocaleString()}</span>
              </div>

              <button
                onClick={handleConfirmOrder}
                disabled={loading || !slipFile}
                style={{
                  ...(S?.primaryBtn || { background: "#6d6fff", color: "#fff", border: "none" }),
                  marginTop: 24, width: "100%", padding: 16, borderRadius: 12, fontFamily: font, fontWeight: 700, fontSize: 16,
                  cursor: (loading || !slipFile) ? "not-allowed" : "pointer",
                  opacity: (loading || !slipFile) ? 0.5 : 1,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8
                }}
              >
                {loading ? "กำลังบันทึกข้อมูล..." : <><ShieldCheck size={20} /> ยืนยันการจองคิว</>}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div style={{ marginTop: "auto" }}><Footer /></div>
    </div>
  );
}