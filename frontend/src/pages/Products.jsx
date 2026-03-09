import React, { useState, useEffect } from "react";
import axios from "axios";
import { Search, Check, Loader2 } from "lucide-react";
import { font, C, S } from "../styles";
import CameraCard from "../components/CameraCard";
import Breadcrumb from "../components/Breadcrumb";
import Footer from "../components/Footer";

const PER_PAGE = 6;

export default function Products({ onNav, filterTypeInit }) {
  const [search, setSearch]           = useState("");
  // 🌟 1. เปลี่ยนจาก String ธรรมดา เป็น Array เพื่อให้ติ๊กได้หลายอันพร้อมกัน
  const [filterType, setFilterType]   = useState(filterTypeInit ? [filterTypeInit] : []);
  const [maxPrice, setMaxPrice]       = useState(10000);
  const [page, setPage]               = useState(1);
  
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCameras = async () => {
      try {
        setLoading(true);
        const apiUrl = import.meta.env.VITE_API_URL;
        const response = await axios.get(`${apiUrl}/cameras`); 
        
        const mappedData = response.data.data.map(item => ({
          id: item.camera_id,
          name: `${item.brand} ${item.model}`,
          price: item.price_per_day,
          available: item.total_stock,
          img: item.image_url,
          type: item.Categories?.category_name === "Digital Camera" ? "digital" : "film", 
          specs: item.description ? item.description.split(" | ") : []
        }));

        setCameras(mappedData);
      } catch (error) {
        console.error("Error fetching cameras:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCameras();
  }, []);

  const filtered = cameras.filter((c) => {
    // ถ้า filterType มีค่า (มีติ๊กถูกอยู่) และประเภทของกล้องไม่อยู่ในรายการที่ติ๊ก = ซ่อน
    if (filterType.length > 0 && !filterType.includes(c.type)) return false;
    
    if (c.price > maxPrice) return false;
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const pages = Math.ceil(filtered.length / PER_PAGE);
  const shown = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  //  ฟังก์ชันสำหรับตอนกดติ๊ก/เอาติ๊กออก
  const toggleTypeFilter = (typeValue) => {
    setFilterType(prev => {
      if (prev.includes(typeValue)) {
        return prev.filter(t => t !== typeValue);
      } else {
        return [...prev, typeValue];
      }
    });
    setPage(1);
  };

  return (
    <div style={{ background: C?.bg || "#1e2032", fontFamily: font, color: "#fff", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      
      <style>{`
        .products-page { padding: 40px 60px; max-width: 1400px; margin: 0 auto; width: 100%; flex: 1; }
        .layout-container { display: flex; gap: 32px; align-items: flex-start; margin-top: 24px; }
        .main-content { flex: 1; min-width: 0; }
        .sidebar { width: 260px; flex-shrink: 0; }
        
        .camera-grid { 
          display: grid; 
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); 
          gap: 24px; 
        }

        .filter-item {
          display: flex; align-items: center; gap: 12px; margin-bottom: 12px; font-size: 14px; cursor: pointer; color: rgba(255,255,255,0.8); transition: color 0.2s;
        }
        .filter-item:hover { color: #fff; }

        @media (max-width: 992px) {
          .products-page { padding: 30px 20px; }
          .layout-container { flex-direction: column-reverse; } 
          .sidebar { width: 100%; }
        }
      `}</style>

      <div className="products-page">
        <Breadcrumb
          items={[{ label: "หน้าหลัก", page: "home" }, { label: "รายการกล้อง" }]}
          onNav={onNav}
        />

        <div className="layout-container">
          {/* ----- ซ้าย: รายการกล้อง (Grid) ----- */}
          <div className="main-content">
            {/* Search */}
            <div style={{ marginBottom: 24, position: "relative" }}>
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="ค้นหากล้อง..."
                style={{ 
                  ...(S?.input || { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 10, color: "#fff" }), 
                  width: "100%", padding: "12px 20px 12px 44px", outline: "none", fontFamily: font 
                }}
              />
              <Search
                size={18}
                color={C?.muted || "rgba(255,255,255,0.5)"}
                style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)" }}
              />
            </div>

            {/* แสดงหน้าโหลดระหว่างรอข้อมูลจาก Database */}
            {loading ? (
              <div style={{ textAlign: "center", padding: "80px 0", color: "#6d6fff", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
                <Loader2 size={40} className="animate-spin" />
                <style>{`@keyframes spin { 100% { transform: rotate(360deg); } } .animate-spin { animation: spin 1s linear infinite; }`}</style>
                <div>กำลังโหลดรายการกล้อง...</div>
              </div>
            ) : (
              <>
                {/* Grid แสดงกล้อง */}
                <div className="camera-grid">
                  {shown.map((c) => <CameraCard key={c.id} camera={c} onNav={onNav} />)}
                </div>

                {/* กรณีไม่พบกล้อง */}
                {shown.length === 0 && (
                  <div style={{ textAlign: "center", padding: "80px 0", color: C?.muted || "rgba(255,255,255,0.5)" }}>
                    ไม่พบกล้องที่ค้นหา ลองปรับตัวกรองใหม่นะครับ
                  </div>
                )}
              </>
            )}

            {/* Pagination */}
            {!loading && pages > 1 && (
              <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 40 }}>
                {[
                  { label: "‹", val: Math.max(1, page - 1) },
                  ...Array.from({ length: pages }, (_, i) => ({ label: String(i + 1), val: i + 1 })),
                  { label: "›", val: Math.min(pages, page + 1) },
                ].map(({ label, val }, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(val)}
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      background: page === val && label !== "‹" && label !== "›" ? (C?.accent || "#6d6fff") : "rgba(255,255,255,0.05)",
                      border: `1px solid ${page === val && label !== "‹" && label !== "›" ? (C?.accent || "#6d6fff") : "rgba(255,255,255,0.1)"}`,
                      color: "#fff",
                      cursor: "pointer",
                      fontFamily: font,
                      fontWeight: page === val ? 700 : 400,
                      transition: "all 0.2s"
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ----- ขวา: ตัวกรอง (Sidebar) ----- */}
          <div className="sidebar">
            <div style={{ ...(S?.card || { background: "rgba(255,255,255,0.05)", borderRadius: 16, padding: 24 }) }}>
              <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                ตัวกรอง <span style={{ color: "rgba(255,255,255,0.4)" }}>≡</span>
              </div>

              <div style={{ marginBottom: 24, paddingBottom: 24, borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>ประเภท</div>
                {[["digital", "กล้องดิจิตอล"], ["film", "กล้องฟิล์ม"]].map(([v, l]) => {
                  const isChecked = filterType.includes(v);
                  return (
                    <div key={v} className="filter-item" onClick={() => toggleTypeFilter(v)}>
                      <div style={{
                        width: 20, height: 20, borderRadius: 6,
                        border: `2px solid ${isChecked ? (C?.accent || "#6d6fff") : "rgba(255,255,255,0.3)"}`,
                        background: isChecked ? (C?.accent || "#6d6fff") : "transparent",
                        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                        transition: "all 0.2s"
                      }}>
                        {isChecked && <Check size={12} color="#fff" strokeWidth={3} />}
                      </div>
                      <span>{l}</span>
                    </div>
                  );
                })}
              </div>

              {/* Price */}
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>ช่วงราคา (บาท) / วัน</div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 10, color: C?.muted || "rgba(255,255,255,0.6)" }}>
                  <span>฿0</span>
                  <span style={{ color: "#fff", fontWeight: 700 }}>฿{maxPrice.toLocaleString()}</span>
                </div>
                <input
                  type="range" min={0} max={10000} step={100} value={maxPrice}
                  onChange={(e) => { setMaxPrice(+e.target.value); setPage(1); }}
                  style={{ width: "100%", accentColor: C?.accent || "#6d6fff", cursor: "pointer" }}
                />
              </div>

            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}