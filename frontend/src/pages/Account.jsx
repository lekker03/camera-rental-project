// Account.jsx
import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { User, Phone, Mail, CheckCircle, X, LogOut, Ticket, Settings, Image as ImageIcon, Trash2, Camera as CameraIcon } from "lucide-react";
import { font, C, S } from "../styles";
import Footer from "../components/Footer";

export default function Account({ onNav, onLogout }) {
  const [isEditing, setIsEditing] = useState(false);
  const [popup, setPopup] = useState({ show: false, message: "", type: "success" });
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null); 

  const [profile, setProfile] = useState({
    first_name: "กำลังโหลด...",
    last_name: "",
    phone: "กำลังโหลด...",
    email: "กำลังโหลด...",
    avatar: "", 
  });

  const [rentalHistory, setRentalHistory] = useState([]);
  const avatarInputRef = useRef(null);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) { 
        console.warn("Fetch Data Failed: No Token");
        onNav("login"); 
        return; 
      }
      
      const apiUrl = import.meta.env.VITE_API_URL;
      
      // ดึงข้อมูลผู้ใช้
      const userRes = await axios.get(`${apiUrl}/users/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const userData = userRes.data.data;
      const userIsAdmin = userData.role === 'admin';
      
      setIsAdmin(userIsAdmin);
      console.log(`Profile Fetched - User ID: ${userData.user_id} | Role: ${userData.role}`);

      setProfile({
        first_name: userData.first_name || "",
        last_name: userData.last_name || "",
        phone: userData.phone_number || "",
        email: userData.email || "",
        avatar: userData.avatar_url || "", 
      });

      // ดึงประวัติการเช่า
      const orderEndpoint = userIsAdmin ? `${apiUrl}/orders/admin/all` : `${apiUrl}/orders/history`;
      const historyRes = await axios.get(orderEndpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log(`Orders Fetched - Count: ${historyRes.data.data.length}`);

      const mappedHistory = historyRes.data.data.map(order => {
        const firstItem = order.Order_Items?.[0] || {};
        const cameraInfo = firstItem.Cameras || {};
        const statusMap = {
          'pending_payment': { text: 'รอตรวจสอบยอด', color: '#ffcc00' },
          'ready_for_pickup': { text: 'ตรวจสอบเรียบร้อย', color: '#6d6fff' },
          'picked_up': { text: 'รับสินค้าแล้ว', color: '#34d399' },
          'returned': { text: 'คืนสินค้าสำเร็จ', color: '#6dffa3' }
        };
        const statusInfo = statusMap[order.order_status] || { text: order.order_status, color: '#fff' };
        const startDate = firstItem.start_date ? new Date(firstItem.start_date).toLocaleDateString('th-TH') : 'ไม่ระบุ';
        const endDate = firstItem.end_date ? new Date(firstItem.end_date).toLocaleDateString('th-TH') : 'ไม่ระบุ';

        return {
          id: order.order_id,
          name: cameraInfo.brand ? `${cameraInfo.brand} ${cameraInfo.model}` : "ไม่พบข้อมูลกล้อง",
          img: cameraInfo.image_url || "https://via.placeholder.com/150?text=No+Image",
          price: order.total_amount || 0,
          pickup_code: order.pickup_code || "-",
          dates: `${startDate} - ${endDate}`,
          status: statusInfo.text,
          statusColor: statusInfo.color,
          raw_status: order.order_status,
          slip_url: order.slip_url 
        };
      });
      setRentalHistory(mappedHistory);
    } catch (error) {
      console.error("Fetch Data Error:", error.message);
      if (error.response?.status === 401) onLogout();
    }
  };

  useEffect(() => { fetchData(); }, [onNav, onLogout]);

  const showAlert = (message, type = "success") => {
    setPopup({ show: true, message, type });
    setTimeout(() => setPopup({ show: false, message: "", type: "success" }), 2500);
  };

  const handleChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      console.log("Avatar file selected. Converting to Base64...");
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile({ ...profile, avatar: reader.result }); 
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    console.log("Saving Profile Update...");
    try {
      const token = localStorage.getItem("token");
      const apiUrl = import.meta.env.VITE_API_URL;
      
      await axios.put(`${apiUrl}/users/profile`, {
        first_name: profile.first_name,
        last_name: profile.last_name,
        phone_number: profile.phone,
        avatar_url: profile.avatar 
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log("Profile Saved Successfully");
      setIsEditing(false);
      showAlert("บันทึกข้อมูลและรูปโปรไฟล์สำเร็จ!", "success");
    } catch (error) {
      console.error("Save Profile Error:", error.message);
      showAlert("เกิดข้อผิดพลาดในการบันทึก", "error");
    }
  };

  const handleApproveOrder = async (orderId) => {
    if (!window.confirm("สลิปถูกต้อง และต้องการยืนยันคิวใช่หรือไม่?")) return;
    console.log(`Admin Action: Approve Order ID: ${orderId}`);
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${import.meta.env.VITE_API_URL}/orders/admin/${orderId}/status`, { order_status: 'ready_for_pickup' }, { headers: { Authorization: `Bearer ${token}` } });
      
      console.log("Approve Order Success");
      showAlert("ตรวจสอบและอนุมัติคิวเรียบร้อย!");
      setSelectedOrder(null); 
      fetchData();
    } catch (error) { 
      console.error("Approve Order Error:", error.message);
      showAlert("เกิดข้อผิดพลาด: " + error.message, "error"); 
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm("คำเตือน: คุณแน่ใจหรือไม่ที่จะลบคำสั่งจองนี้?")) return;
    console.log(`Admin Action: Delete Order ID: ${orderId}`);
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${import.meta.env.VITE_API_URL}/orders/admin/${orderId}`, { headers: { Authorization: `Bearer ${token}` } });
      
      console.log("Delete Order Success");
      showAlert("ลบคำสั่งจองสำเร็จ!");
      setSelectedOrder(null); 
      fetchData();
    } catch (error) { 
      console.error("Delete Order Error:", error.message);
      showAlert("ลบไม่สำเร็จ: " + error.message, "error"); 
    }
  };

  return (
    <div style={{ background: C?.bg || "#1e2032", fontFamily: font, color: "#fff", display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      {/* ... (ส่วนแสดงผล UI ทั้งหมดคงไว้เหมือนเดิม) ... */}
      
      {popup.show && (
        <div style={{ position: "fixed", top: 80, left: "50%", transform: "translateX(-50%)", zIndex: 9999, background: "rgba(30,34,53,0.95)", border: `1px solid ${popup.type === "success" ? "#34d399" : "#ff6b6b"}`, backdropFilter: "blur(8px)", padding: "12px 24px", borderRadius: "50px", display: "flex", alignItems: "center", gap: 10, boxShadow: "0 8px 32px rgba(0,0,0,0.4)" }}>
          {popup.type === "success" ? <CheckCircle size={22} color="#34d399" /> : <X size={22} color="#ff6b6b" />}
          <div style={{ fontWeight: 700 }}>{popup.message}</div>
        </div>
      )}

      {showLogoutConfirm && (
        <div style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "rgba(30, 34, 53, 0.95)", padding: "36px 32px", borderRadius: "24px", width: "90%", maxWidth: "400px", textAlign: "center" }}>
            <LogOut size={48} color="#ff6b6b" style={{ marginBottom: 20, margin: "0 auto" }} />
            <h3 style={{ margin: "0 0 12px", fontSize: 20, fontWeight: 800 }}>ออกจากระบบ?</h3>
            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={() => setShowLogoutConfirm(false)} style={{ flex: 1, background: "rgba(255,255,255,0.1)", border: "none", padding: "12px", borderRadius: "30px", color: "#fff", cursor: "pointer", fontFamily: font }}>ยกเลิก</button>
              <button onClick={onLogout} style={{ flex: 1, background: "#ff6b6b", border: "none", padding: "12px", borderRadius: "30px", color: "#fff", cursor: "pointer", fontWeight: 700, fontFamily: font }}>ตกลง</button>
            </div>
          </div>
        </div>
      )}

      {selectedOrder && (
        <div style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "#2b3040", padding: "24px 32px", borderRadius: "20px", width: "90%", maxWidth: "450px", boxShadow: "0 10px 40px rgba(0,0,0,0.5)", position: "relative" }}>
            <button onClick={() => setSelectedOrder(null)} style={{ position: "absolute", top: 20, right: 20, background: "none", border: "none", color: "#fff", cursor: "pointer" }}><X size={24} /></button>
            <h3 style={{ margin: "0 0 20px", fontSize: 20, fontWeight: 800 }}>รายละเอียดการจอง #{selectedOrder.pickup_code}</h3>
            
            <div style={{ display: "flex", gap: 16, marginBottom: 20, background: "rgba(255,255,255,0.05)", padding: 16, borderRadius: 12 }}>
              <img src={selectedOrder.img} alt="" style={{ width: 60, height: 60, objectFit: "cover", borderRadius: 8, background: "#fff" }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{selectedOrder.name}</div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", marginTop: 4 }}>📅 {selectedOrder.dates}</div>
                <div style={{ fontWeight: 800, fontSize: 16, color: "#6dffa3", marginTop: 4 }}>฿{selectedOrder.price.toLocaleString()}</div>
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 14 }}>หลักฐานการโอนเงิน (สลิป)</div>
              {selectedOrder.slip_url ? (
                <div style={{ border: "2px dashed rgba(255,255,255,0.2)", borderRadius: 12, padding: 4, background: "#fff", height: 250, display: "flex", justifyContent: "center" }}>
                  <img src={selectedOrder.slip_url} alt="Slip" style={{ height: "100%", maxWidth: "100%", objectFit: "contain" }} />
                </div>
              ) : (
                <div style={{ border: "2px dashed rgba(255,255,255,0.2)", borderRadius: 12, padding: 40, textAlign: "center", color: "rgba(255,255,255,0.5)" }}>
                  <ImageIcon size={32} style={{ marginBottom: 8, margin: "0 auto" }} />
                  <div>ไม่พบรูปสลิปโอนเงิน</div>
                </div>
              )}
            </div>

            {isAdmin && (
              <div style={{ display: "flex", gap: 12 }}>
                {selectedOrder.raw_status === 'pending_payment' && (
                  <button onClick={() => handleApproveOrder(selectedOrder.id)} style={{ flex: 1, background: "#34d399", border: "none", padding: "14px", borderRadius: "12px", color: "#000", cursor: "pointer", fontWeight: 800, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: font }}>
                    <CheckCircle size={18} /> ตรวจสอบเรียบร้อย
                  </button>
                )}
                <button onClick={() => handleDeleteOrder(selectedOrder.id)} style={{ flex: selectedOrder.raw_status === 'pending_payment' ? "0.3" : 1, background: "rgba(255,107,107,0.1)", border: "1px solid #ff6b6b", padding: "14px", borderRadius: "12px", color: "#ff6b6b", cursor: "pointer", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font }}>
                  <Trash2 size={18} /> {selectedOrder.raw_status !== 'pending_payment' && "ลบออเดอร์"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .account-page { padding: 40px 60px; max-width: 1400px; margin: 0 auto; width: 100%; flex: 1; }
        .grid-layout { display: grid; grid-template-columns: 320px 1fr; gap: 36px; }
        .edit-input { width: 100%; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.2); color: #fff; padding: 10px 14px; border-radius: 8px; margin-top: 4px; outline: none; box-sizing: border-box; font-family: ${font}; }
        .rental-card { display: flex; align-items: center; gap: 16px; padding: 18px 20px; border-radius: 14px; margin-bottom: 16px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); cursor: pointer; transition: 0.2s; }
        .rental-card:hover { background: rgba(255,255,255,0.1); border-color: rgba(109,111,255,0.4); transform: translateX(5px); }
        .status-badge { padding: 6px 14px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; }
        @media (max-width: 992px) { .account-page { padding: 30px 20px; } .grid-layout { grid-template-columns: 1fr; } .rental-card { flex-wrap: wrap; } }
      `}</style>

      <div className="account-page">
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 32 }}>
          <button onClick={() => onNav("home")} style={{ background: "none", border: "none", color: "#fff", fontSize: 24, cursor: "pointer" }}>←</button>
          <h2 style={{ margin: 0, fontWeight: 800 }}>{isAdmin ? "ข้อมูลผู้ดูแลระบบ" : "บัญชีของฉัน"}</h2>
        </div>

        <div className="grid-layout">
          {/* Profile Section */}
          <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 20, padding: "40px 24px", height: "fit-content", border: "1px solid rgba(255,255,255,0.1)" }}>
            
            <div style={{ position: "relative", width: 100, height: 100, margin: "0 auto 20px" }}>
              <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "#2b3548", display: "flex", alignItems: "center", justifyContent: "center", border: "3px solid #6d6fff", overflow: "hidden" }}>
                {profile.avatar ? <img src={profile.avatar} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <User size={50} color="rgba(255,255,255,0.5)" />}
              </div>
              
              {isEditing && (
                <>
                  <input type="file" accept="image/*" ref={avatarInputRef} onChange={handleAvatarChange} style={{ display: "none" }} />
                  <button 
                    onClick={() => avatarInputRef.current.click()}
                    style={{ position: "absolute", bottom: 0, right: -5, background: "#6d6fff", border: "none", width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#fff", boxShadow: "0 4px 10px rgba(0,0,0,0.5)" }}
                  >
                    <CameraIcon size={16} />
                  </button>
                </>
              )}
            </div>

            {isEditing ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
                <div><label style={{ fontSize: 11, opacity: 0.6 }}>ชื่อจริง</label><input name="first_name" value={profile.first_name} onChange={handleChange} className="edit-input" /></div>
                <div><label style={{ fontSize: 11, opacity: 0.6 }}>นามสกุล</label><input name="last_name" value={profile.last_name} onChange={handleChange} className="edit-input" /></div>
                <div><label style={{ fontSize: 11, opacity: 0.6 }}>เบอร์โทร</label><input name="phone" value={profile.phone} onChange={handleChange} className="edit-input" /></div>
              </div>
            ) : (
              <div style={{ textAlign: "center", marginBottom: 24 }}>
                <h3 style={{ margin: "0 0 16px" }}>{profile.first_name} {profile.last_name}</h3>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 13, opacity: 0.7, marginBottom: 8 }}><Phone size={14} /> {profile.phone}</div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 13, opacity: 0.7 }}><Mail size={14} /> {profile.email}</div>
              </div>
            )}

            <div style={{ display: "flex", gap: 8, flexDirection: "column" }}>
              <div style={{ display: "flex", gap: 8 }}>
                {isEditing ? (
                  <>
                    <button onClick={handleSave} style={{ flex: 1, background: "#6d6fff", border: "none", padding: "10px", borderRadius: 10, color: "#fff", cursor: "pointer", fontWeight: 700, fontFamily: font }}>บันทึก</button>
                    <button onClick={() => setIsEditing(false)} style={{ flex: 1, background: "rgba(255,255,255,0.1)", border: "none", padding: "10px", borderRadius: 10, color: "#fff", cursor: "pointer", fontFamily: font }}>ยกเลิก</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => setIsEditing(true)} style={{ flex: 1, background: "#6d6fff", border: "none", padding: "10px", borderRadius: 10, color: "#fff", cursor: "pointer", fontFamily: font }}>แก้ไขโปรไฟล์</button>
                    <button onClick={() => setShowLogoutConfirm(true)} style={{ flex: 1, background: "#ff6b6b", border: "none", padding: "10px", borderRadius: 10, color: "#fff", cursor: "pointer", fontFamily: font }}>ออกจากระบบ</button>
                  </>
                )}
              </div>
              
              {isAdmin && !isEditing && (
                <button onClick={() => onNav("admin-cameras")} style={{ marginTop: 8, width: "100%", background: "rgba(109,111,255,0.15)", border: "1px solid #6d6fff", padding: "12px", borderRadius: 10, color: "#fff", cursor: "pointer", fontFamily: font, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontWeight: 700 }}>
                  <Settings size={18} color="#6d6fff" /> จัดการคลังกล้อง
                </button>
              )}
            </div>
          </div>

          {/* History Section */}
          <div>
            <h3 style={{ margin: "0 0 20px" }}>{isAdmin ? "รายการจองของลูกค้าทั้งหมด" : "ประวัติการเช่า (มารับสินค้าที่ร้าน)"}</h3>
            {rentalHistory.length === 0 ? (
              <div style={{ padding: 60, textAlign: "center", background: "rgba(255,255,255,0.02)", borderRadius: 16, border: "1px dashed rgba(255,255,255,0.1)" }}>
                <p style={{ opacity: 0.5 }}>ยังไม่มีรายการ</p>
              </div>
            ) : (
              rentalHistory.map((r) => (
                <div key={r.id} className="rental-card" onClick={() => setSelectedOrder(r)}>
                  <div style={{ width: 60, height: 60, background: "#fff", borderRadius: 8, padding: 4, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                    <img src={r.img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, opacity: 0.5 }}>ORDER #{r.id}</div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{r.name}</div>
                    <div style={{ fontSize: 12, opacity: 0.7 }}>📅 {r.dates}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4, color: "#6dffa3" }}>
                      <Ticket size={14} /> <span style={{ fontWeight: 800, fontSize: 14 }}>{r.pickup_code}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className="status-badge" style={{ background: r.statusColor + "22", color: r.statusColor, border: `1px solid ${r.statusColor}44` }}>{r.status}</div>
                    <div style={{ fontWeight: 800, fontSize: 18, marginTop: 8 }}>฿{r.price.toLocaleString()}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      <div style={{ marginTop: "auto" }}><Footer /></div>
    </div>
  );
}