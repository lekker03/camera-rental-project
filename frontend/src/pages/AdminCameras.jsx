import React, { useState, useEffect } from "react";
import axios from "axios";
import { Edit, Trash2, Plus, X } from "lucide-react";
import { font, C, S } from "../styles";

export default function AdminCameras({ onNav }) {
  const [cameras, setCameras] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  
  const initialForm = {
    brand: "", model: "", description: "", price_per_day: "", total_stock: "", image_url: "", category_id: 1, is_active: true
  };
  const [formData, setFormData] = useState(initialForm);

  // 1. ดึงข้อมูลกล้องทั้งหมด
  const fetchCameras = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL;
      const res = await axios.get(`${apiUrl}/cameras`);
      
      console.log(`Admin Fetched Cameras: ${res.data.data.length} items`);
      setCameras(res.data.data);
    } catch (error) {
      console.error("Fetch Cameras Error:", error.message);
    }
  };

  useEffect(() => { fetchCameras(); }, []);

  // 2. จัดการข้อมูลตอนพิมพ์ในฟอร์ม
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 3. เปิด Popup ฟอร์ม
  const openModal = (camera = null) => {
    console.log(`Open Modal: ${camera ? 'Edit Camera ID ' + camera.camera_id : 'Add New Camera'}`);
    if (camera) {
      setEditId(camera.camera_id);
      setFormData(camera); 
    } else {
      setEditId(null);
      setFormData(initialForm);
    }
    setIsModalOpen(true);
  };

  // 4. กดปุ่มบันทึก
  const handleSave = async (e) => {
    e.preventDefault();
    console.log(`Saving Camera: ${editId ? 'Update ID ' + editId : 'Create New'}`);
    
    try {
      const token = localStorage.getItem("token");
      const apiUrl = import.meta.env.VITE_API_URL;
      const headers = { Authorization: `Bearer ${token}` };

      if (editId) {
        await axios.put(`${apiUrl}/cameras/${editId}`, formData, { headers });
        alert("อัปเดตกล้องสำเร็จ!");
      } else {
        await axios.post(`${apiUrl}/cameras`, formData, { headers });
        alert("เพิ่มกล้องสำเร็จ!");
      }

      setIsModalOpen(false);
      fetchCameras(); 
    } catch (error) {
      console.error("Save Camera Error:", error.response?.data?.error || error.message);
      alert("เกิดข้อผิดพลาด: " + (error.response?.data?.error || error.message));
    }
  };

  // 5. กดปุ่มลบ
  const handleDelete = async (id) => {
    if (!window.confirm("คุณแน่ใจหรือไม่ที่จะลบกล้องตัวนี้?")) return;
    console.log(`Deleting Camera ID: ${id}`);

    try {
      const token = localStorage.getItem("token");
      const apiUrl = import.meta.env.VITE_API_URL;

      await axios.delete(`${apiUrl}/cameras/${id}`, { 
        headers: { Authorization: `Bearer ${token}` } 
      });

      alert("ลบกล้องสำเร็จ!");
      fetchCameras(); 
    } catch (error) {
      console.error("Delete Camera Error:", error.response?.data?.error || error.message);
      alert("ลบไม่สำเร็จ: " + (error.response?.data?.error || error.message));
    }
  };

  return (
    <div style={{ background: C?.bg || "#1e2032", minHeight: "100vh", fontFamily: font, color: "#fff", padding: "40px 60px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 30, alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button onClick={() => onNav("home")} style={{ background: "none", border: "none", color: "#fff", fontSize: 24, cursor: "pointer" }}>←</button>
          <h2 style={{ margin: 0, fontWeight: 800 }}>จัดการกล้อง (Admin)</h2>
        </div>
        <button onClick={() => openModal()} style={{ display: "flex", alignItems: "center", gap: 8, background: "#6d6fff", color: "#fff", border: "none", padding: "10px 20px", borderRadius: 8, cursor: "pointer", fontWeight: "bold" }}>
          <Plus size={18} /> เพิ่มกล้องใหม่
        </button>
      </div>

      <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: 20, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.6)" }}>
              <th style={{ padding: 12 }}>รูปภาพ</th>
              <th style={{ padding: 12 }}>แบรนด์/รุ่น</th>
              <th style={{ padding: 12 }}>ราคา/วัน</th>
              <th style={{ padding: 12 }}>สต็อก</th>
              <th style={{ padding: 12 }}>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {cameras.map(c => (
              <tr key={c.camera_id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <td style={{ padding: 12 }}><img src={c.image_url} alt="" style={{ width: 50, height: 50, objectFit: "cover", borderRadius: 8, background: "#fff" }} /></td>
                <td style={{ padding: 12, fontWeight: 700 }}>{c.brand} {c.model}</td>
                <td style={{ padding: 12, color: "#6dffa3" }}>฿{c.price_per_day}</td>
                <td style={{ padding: 12 }}>{c.total_stock}</td>
                <td style={{ padding: 12, display: "flex", gap: 10 }}>
                  <button onClick={() => openModal(c)} style={{ background: "rgba(255,255,255,0.1)", border: "none", padding: 8, borderRadius: 6, color: "#fff", cursor: "pointer" }}><Edit size={16} /></button>
                  <button onClick={() => handleDelete(c.camera_id)} style={{ background: "rgba(255,107,107,0.1)", border: "none", padding: 8, borderRadius: 6, color: "#ff6b6b", cursor: "pointer" }}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)" }}>
          <div style={{ background: "#2b3040", padding: 30, borderRadius: 16, width: "500px", maxWidth: "90%", boxShadow: "0 10px 40px rgba(0,0,0,0.3)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
              <h3 style={{ margin: 0 }}>{editId ? "แก้ไขข้อมูลกล้อง" : "เพิ่มกล้องใหม่"}</h3>
              <X onClick={() => setIsModalOpen(false)} style={{ cursor: "pointer" }} />
            </div>
            <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", gap: 12 }}>
                <input name="brand" value={formData.brand} onChange={handleChange} placeholder="แบรนด์ (เช่น Canon)" required style={{...inputStyle, flex: 1}} />
                <input name="model" value={formData.model} onChange={handleChange} placeholder="รุ่น (เช่น EOS R6)" required style={{...inputStyle, flex: 1}} />
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <input name="price_per_day" type="number" value={formData.price_per_day} onChange={handleChange} placeholder="ราคาเช่า/วัน (บาท)" required style={{...inputStyle, flex: 1}} />
                <input name="total_stock" type="number" value={formData.total_stock} onChange={handleChange} placeholder="จำนวนสต็อก" required style={{...inputStyle, flex: 1}} />
              </div>
              <select name="category_id" value={formData.category_id} onChange={handleChange} style={inputStyle}>
                <option value={1}>กล้องดิจิตอล</option>
                <option value={2}>กล้องฟิล์ม</option>
              </select>
              <textarea name="description" value={formData.description} onChange={handleChange} placeholder="รายละเอียดสเปค (คั่นด้วย | เช่น 24MP | 4K Video)" style={{ ...inputStyle, minHeight: 80 }} />
              <input name="image_url" value={formData.image_url} onChange={handleChange} placeholder="URL รูปภาพ (เช่น https://...)" style={inputStyle} />
              <button type="submit" style={{ background: "#6d6fff", color: "#fff", border: "none", padding: 14, borderRadius: 8, marginTop: 10, fontWeight: 700, cursor: "pointer", fontSize: 16 }}>
                {editId ? "บันทึกการแก้ไข" : "เพิ่มกล้อง"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const inputStyle = { padding: "12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.2)", background: "rgba(0,0,0,0.2)", color: "#fff", outline: "none", width: "100%", boxSizing: "border-box", fontFamily: font };