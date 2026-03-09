//Navbar.jsx
import React, { useState } from "react";
import { Search, Heart, User, ShoppingCart } from "lucide-react";
import { font, C } from "../styles";

function NavIcon({ children, onClick, badge }) {
  return (
    <div
      onClick={onClick}
      style={{
        position: "relative",
        cursor: "pointer",
        color: "rgba(255,255,255,0.8)",
        display: "flex",
        alignItems: "center",
        height: "100%",
        padding: "0 8px"
      }}
    >
      {children}
      {badge > 0 && (
        <div
          style={{
            position: "absolute",
            top: "calc(50% - 16px)", 
            right: -4,
            background: C?.accent || "#6d6fff",
            borderRadius: "50%",
            width: 16,
            height: 16,
            fontSize: 10,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
          }}
        >
          {badge}
        </div>
      )}
    </div>
  );
}

export default function Navbar({ onNav, cartCount, favoritesCount, activeTab, isLoggedIn, onLogout }) {
  const [showCameraMenu, setShowCameraMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <>
      <style>{`
        .nav-container { padding: 0 60px; }
        .nav-links { display: flex; gap: 32px; align-items: center; height: 100%; }
        .nav-icons { display: flex; gap: 16px; align-items: center; height: 100%; }
        
        .nav-item {
          cursor: pointer;
          font-size: 14px;
          transition: color 0.2s;
          white-space: nowrap;
          height: 100%;
          display: flex;
          align-items: center;
          padding: 0 4px;
        }

        .dropdown-box {
          position: absolute;
          top: 60px;
          background: rgba(30, 34, 53, 0.98);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          padding: 8px 0;
          min-width: 160px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.5);
          z-index: 200;
          overflow: hidden;
        }

        .dropdown-item {
          padding: 12px 24px;
          cursor: pointer;
          font-size: 14px;
          color: #fff;
          transition: background 0.2s;
          text-align: center;
          white-space: nowrap;
        }
        .dropdown-item:hover { background: rgba(255,255,255,0.1); }
        
        @media (max-width: 900px) {
          .nav-container { padding: 0 20px !important; }
          .nav-links { gap: 16px !important; }
        }
      `}</style>
      
      <nav
        className="nav-container"
        style={{
          background: "rgba(22,24,50,0.97)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          color: "#fff",
          height: 72,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "sticky",
          top: 0,
          zIndex: 100,
          fontFamily: font,
        }}
      >
        <div onClick={() => onNav("home")} style={{ fontWeight: 800, fontSize: 18, letterSpacing: 2, cursor: "pointer", whiteSpace: "nowrap" }}>
          CHAOCAMERA
        </div>

        <div className="nav-links">
          {[
            { l: "หน้าหลัก",   p: "home"     },
            { l: "วิธีการเช่า", p: "guide"    },
            { l: "ติดต่อ",     p: "contact"  },
            { l: "กล้อง ▾",   p: "products" },
          ].map(({ l, p }) => {
            
            // เช็คว่าเมนูไหนกำลังถูกเลือก ให้เปลี่ยนเป็นตัวหนาและสีสว่างขึ้น
            const isActive = activeTab === p;
            const linkStyle = {
              color: isActive ? "#fff" : "rgba(255,255,255,0.75)",
              fontWeight: isActive ? 700 : 400,
            };

            if (l === "กล้อง ▾") {
              return (
                <div key={l} onMouseEnter={() => setShowCameraMenu(true)} onMouseLeave={() => setShowCameraMenu(false)} style={{ position: "relative", height: "100%" }}>
                  
                  {/* ---- เอา onClick ออก และตั้ง cursor เป็น default ให้กดที่คำว่ากล้องไม่ได้ ---- */}
                  <div 
                    className="nav-item"
                    style={{ ...linkStyle, cursor: "default" }}
                  >
                    {l}
                  </div>
                  
                  {/* กล่อง Dropdown ที่จะโผล่มาตอน Hover */}
                  {showCameraMenu && (
                    <div className="dropdown-box" style={{ left: "50%", transform: "translateX(-50%)" }}>
                      <div className="dropdown-item" onClick={() => { setShowCameraMenu(false); onNav("products", { filterType: "digital" }); }}>กล้องดิจิตอล</div>
                      <div className="dropdown-item" onClick={() => { setShowCameraMenu(false); onNav("products", { filterType: "film" }); }}>กล้องฟิล์ม</div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <div key={l} className="nav-item" onClick={() => onNav(p)} style={linkStyle}>
                {l}
              </div>
            );
          })}
        </div>

        <div className="nav-icons">
          {/* ค้นหา */}
          <NavIcon onClick={() => onNav("products")}><Search size={19} /></NavIcon>
          
          {/* รายการโปรด */}
          <NavIcon onClick={() => onNav("favorites")} badge={favoritesCount}>
            <Heart size={19} />
          </NavIcon>
          
          {/* บัญชีผู้ใช้ */}
          <div onMouseEnter={() => setShowUserMenu(true)} onMouseLeave={() => setShowUserMenu(false)} style={{ position: "relative", height: "100%" }}>
            <NavIcon onClick={() => onNav(isLoggedIn ? "account" : "login")}>
              <User size={19} strokeWidth={1.5} />
            </NavIcon>

            {showUserMenu && (
              <div className="dropdown-box" style={{ right: "-10px", top: "60px" }}>
                {!isLoggedIn ? (
                  <>
                    <div className="dropdown-item" onClick={() => { setShowUserMenu(false); onNav("login"); }}>เข้าสู่ระบบ</div>
                    <div className="dropdown-item" onClick={() => { setShowUserMenu(false); onNav("register"); }}>สมัครสมาชิก</div>
                  </>
                ) : (
                  <>
                    <div className="dropdown-item" onClick={() => { setShowUserMenu(false); onNav("account"); }}>บัญชีผู้ใช้</div>
                    <div className="dropdown-item" onClick={() => { setShowUserMenu(false); onNav("account"); }}>ประวัติการเช่า</div>
                    <div className="dropdown-item" style={{ color: "#ff6b6b", fontWeight: 700 }} onClick={() => { setShowUserMenu(false); onLogout(); }}>ออกจากระบบ</div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* รถเข็น */}
          <NavIcon onClick={() => onNav("cart")} badge={cartCount}>
            <ShoppingCart size={19} />
          </NavIcon>
        </div>
      </nav>
    </>
  );
}