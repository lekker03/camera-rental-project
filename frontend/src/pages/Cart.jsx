//Cart.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Trash2, Loader2 } from "lucide-react";
import { font, C, S } from "../styles";
import Footer from "../components/Footer";

export default function Cart({ cartItems, setCartItems, onNav }) {
  const [loading, setLoading] = useState(true);
  const [checked, setChecked] = useState({});

  useEffect(() => {
    fetchCartData();
  }, []);

  const fetchCartData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        onNav("login");
        return;
      }

      const apiUrl = import.meta.env.VITE_API_URL;
      
      // 🌟 แก้ไข: เติม 's' ตรง cart เป็น carts เพื่อให้ตรงกับ API ตอนที่ยิง Post มา
      const res = await axios.get(`${apiUrl}/carts`, { 
        headers: { Authorization: `Bearer ${token}` }
      });

      // ดักจับกรณีที่ API ไม่ได้คืนค่า data.data กลับมา (กันหน้าขาว)
      if (!res.data || !res.data.data) {
          setCartItems([]);
          return;
      }

      const fetchedItems = res.data.data.map((item) => {
        const d1 = new Date(item.start_date);
        const d2 = new Date(item.end_date);
        const diffTime = Math.abs(d2 - d1);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;

        // ดักจับกรณีข้อมูลกล้องหาย เพื่อไม่ให้หน้าเว็บพัง
        const cameraInfo = item.Cameras || {}; 

        return {
          cart_item_id: item.cart_item_id, 
          id: item.camera_id,              
          name: cameraInfo.brand ? `${cameraInfo.brand} ${cameraInfo.model}` : "กล้องไม่มีชื่อ",
          price: cameraInfo.price_per_day || 0,
          img: cameraInfo.image_url || "",
          qty: item.quantity,
          days: diffDays,
          startDate: item.start_date,
          endDate: item.end_date
        };
      });

      setCartItems(fetchedItems);

      const initialChecked = Object.fromEntries(fetchedItems.map((i) => [i.cart_item_id, true]));
      setChecked(initialChecked);

    } catch (error) {
      console.error("Fetch cart error:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateQty = async (cartItemId, delta, currentQty) => {
    const newQty = Math.max(1, currentQty + delta);
    if (newQty === currentQty) return;

    // อัปเดตตัวเลขบนหน้าจอชั่วคราวให้ดูไว
    setCartItems((prev) =>
      prev.map((i) => (i.cart_item_id === cartItemId ? { ...i, qty: newQty } : i))
    );

    try {
      const token = localStorage.getItem("token");
      const apiUrl = import.meta.env.VITE_API_URL;
      
      await axios.put(`${apiUrl}/carts/${cartItemId}`, 
        { quantity: newQty }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (error) {
      console.error("Update quantity error:", error);
      
      // ดึงข้อความ Error จาก Backend มาโชว์
      if (error.response && error.response.data && error.response.data.error) {
        alert(error.response.data.error); 
      } else {
        alert("ไม่สามารถเพิ่มจำนวนสินค้าได้");
      }
      
      // ดึงข้อมูลตะกร้าเก่ากลับมาทับ เพราะของในสต็อกไม่พอ
      fetchCartData(); 
    }
  };

  const remove = async (cartItemId) => {
    setCartItems((prev) => prev.filter((i) => i.cart_item_id !== cartItemId));
    setChecked((p) => { const n = { ...p }; delete n[cartItemId]; return n; });

    try {
      const token = localStorage.getItem("token");
      const apiUrl = import.meta.env.VITE_API_URL;
      
      // 🌟 แก้ไข: เติม s ตรง cart
      await axios.delete(`${apiUrl}/carts/${cartItemId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (error) {
      console.error("Remove item error:", error);
      fetchCartData(); 
    }
  };

  const selected = cartItems.filter((i) => checked[i.cart_item_id]);
  const totalItems = selected.reduce((s, i) => s + i.qty, 0);
  const totalDays = selected.reduce((s, i) => Math.max(s, i.days || 0), 0);
  const totalPrice = selected.reduce((s, i) => s + i.price * i.qty * (i.days || 1), 0);

  if (loading) {
    return (
      <div style={{ background: C?.bg || "#1e2032", height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
        <Loader2 size={40} className="animate-spin" style={{ color: "#6d6fff", animation: "spin 1s linear infinite" }} />
        <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ background: C?.bg || "#1e2032", fontFamily: font, color: "#fff", display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <style>{`
        .cart-page { padding: 40px 60px; max-width: 1400px; margin: 0 auto; width: 100%; flex: 1; }
        .cart-layout { display: grid; grid-template-columns: 1.4fr 1fr; gap: 40px; }
        .cart-item-card { display: flex; align-items: center; gap: 16px; padding: 18px; border-radius: 16px; margin-bottom: 16px; transition: background 0.2s; }
        .cart-item-info { flex: 1; min-width: 150px; }
        .cart-item-controls { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
        
        @media (max-width: 992px) {
          .cart-page { padding: 30px 20px; }
          .cart-layout { grid-template-columns: 1fr; }
          .cart-item-card { flex-wrap: wrap; }
          .cart-item-controls { width: 100%; justify-content: flex-end; margin-top: 10px; }
        }
      `}</style>

      <div className="cart-page">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4, flexWrap: "wrap", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              onClick={() => onNav("products")}
              style={{ background: "none", border: "none", color: "#fff", fontSize: 22, cursor: "pointer" }}
            >
              ←
            </button>
            <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>รถเข็น</h2>
          </div>
          <button
            onClick={() => onNav("products")}
            style={{ ...(S?.primaryBtn || { background: "#6d6fff", color: "#fff", border: "none" }), borderRadius: 30, padding: "10px 24px", cursor: "pointer", fontFamily: font }}
          >
            + เลือกสินค้าเพิ่ม
          </button>
        </div>

        <div style={{ fontSize: 13, color: C?.muted || "rgba(255,255,255,0.6)", marginBottom: 28 }}>
          รายการสินค้าในรถเข็น ({cartItems.length} รายการ)
        </div>

        <div className="cart-layout">
          {/* Items */}
          <div>
            {cartItems.length === 0 && (
              <div style={{ textAlign: "center", padding: "60px 0", color: C?.muted || "rgba(255,255,255,0.6)", background: "rgba(255,255,255,0.02)", borderRadius: 16, border: "1px dashed rgba(255,255,255,0.1)" }}>
                <div style={{ fontSize: 16, marginBottom: 16 }}>ไม่มีสินค้าในรถเข็น</div>
                <button onClick={() => onNav("products")} style={{ background: "#6d6fff", border: "none", padding: "10px 24px", borderRadius: 30, color: "#fff", cursor: "pointer", fontFamily: font }}>
                  เริ่มค้นหากล้อง
                </button>
              </div>
            )}

            {cartItems.map((item) => (
              <div
                key={item.cart_item_id}
                className="cart-item-card"
                style={{
                  background: checked[item.cart_item_id] ? "rgba(109,111,255,0.18)" : "rgba(255,255,255,0.04)",
                  border: `1px solid ${checked[item.cart_item_id] ? "rgba(109,111,255,0.5)" : "rgba(255,255,255,0.1)"}`,
                }}
              >
                <input
                  type="checkbox"
                  checked={!!checked[item.cart_item_id]}
                  onChange={() => setChecked((p) => ({ ...p, [item.cart_item_id]: !p[item.cart_item_id] }))}
                  style={{ width: 18, height: 18, cursor: "pointer" }}
                />

                <div style={{ width: 90, height: 90, borderRadius: 12, background: "#fff", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: 8 }}>
                  <img src={item.img} alt={item.name}
                    style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "8px" }}
                  />
                </div>

                <div className="cart-item-info">
                  <div style={{ fontWeight: 700, marginBottom: 4, fontSize: 15 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: C?.muted || "rgba(255,255,255,0.6)", marginBottom: 8 }}>
                    📅 {new Date(item.startDate).toLocaleDateString()} - {new Date(item.endDate).toLocaleDateString()} ({item.days} วัน)
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>
                    ฿ {item.price.toLocaleString()}{" "}
                    <span style={{ fontSize: 12, fontWeight: 400, color: C?.muted || "rgba(255,255,255,0.6)" }}>/ วัน</span>
                  </div>
                </div>

                <div className="cart-item-controls">
                  <button
                    onClick={() => remove(item.cart_item_id)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#ff6b6b", padding: 8, display: "flex", alignItems: "center" }}
                  >
                    <Trash2 size={18} />
                  </button>

                  <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.05)", padding: "4px", borderRadius: 8 }}>
                    <button
                      onClick={() => updateQty(item.cart_item_id, -1, item.qty)}
                      style={{ width: 28, height: 28, borderRadius: 6, border: "none", background: C?.accent || "#6d6fff", color: "#fff", cursor: "pointer", fontFamily: font }}
                    >
                      -
                    </button>
                    <span style={{ minWidth: 20, textAlign: "center", fontWeight: 700 }}>{item.qty}</span>
                    <button
                      onClick={() => updateQty(item.cart_item_id, 1, item.qty)}
                      style={{ width: 28, height: 28, borderRadius: 6, border: "none", background: C?.accent || "#6d6fff", color: "#fff", cursor: "pointer", fontFamily: font }}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div>
            <div style={{ ...(S?.card || { background: "rgba(255,255,255,0.05)", borderRadius: 16, padding: 24 }) }}>
              <div style={{ fontWeight: 700, marginBottom: 20, fontSize: 16 }}>สรุปข้อมูลคำสั่งซื้อ</div>

              {[
                ["จำนวนรายการ", `${selected.length} รายการ`],
                ["จำนวนกล้องทั้งหมด", `${totalItems} ตัว`],
                ["จำนวนวันเช่ารวม", `${totalDays} วัน`],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 14 }}>
                  <span style={{ color: C?.muted || "rgba(255,255,255,0.6)" }}>{k}</span>
                  <span style={{ fontWeight: 600 }}>{v}</span>
                </div>
              ))}

              <div
                style={{
                  display: "flex", justifyContent: "space-between",
                  fontWeight: 700, fontSize: 18, marginTop: 14, paddingTop: 14,
                  borderTop: "1px solid rgba(255,255,255,0.15)",
                }}
              >
                <span>ราคารวมสุทธิ</span>
                <span style={{ color: C?.accent || "#6d6fff" }}>฿ {totalPrice.toLocaleString()}</span>
              </div>

              <button
                disabled={selected.length === 0}
                onClick={() => {
                  setCartItems(selected);
                  onNav("checkout");
                }}
                style={{
                  ...(S?.primaryBtn || { background: "#6d6fff", color: "#fff", border: "none" }),
                  marginTop: 20, width: "100%", padding: 14, borderRadius: 12,
                  opacity: selected.length === 0 ? 0.5 : 1,
                  cursor: selected.length === 0 ? "not-allowed" : "pointer",
                  fontFamily: font, fontWeight: 700,
                }}
              >
                ยืนยันการเช่าสินค้า
              </button>
            </div>
          </div>
        </div>
      </div>
      <div style={{ marginTop: "auto" }}><Footer /></div>
    </div>
  );
}