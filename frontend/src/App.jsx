import { useState, useEffect } from "react";
import { font } from "./styles";

// Components
import Navbar from "./components/Navbar";

// Pages
import AdminCameras from "./pages/AdminCameras";
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import DatePicker from "./pages/DatePicker";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Account from "./pages/Account";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Favorites from "./pages/Favorites";

export default function App() {
  const [page, setPage] = useState("home");
  const [activeTab, setActiveTab] = useState("home");
  const [pageData, setPageData] = useState({});
  const [cartItems, setCartItems] = useState([]);

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [favorites, setFavorites] = useState([]);

  // 1. ตรวจสอบสถานะการล็อกอินเมื่อเริ่มต้นแอป
  useEffect(() => {
    const token = localStorage.getItem("token");
    console.log(`[App Init] Auth Status: ${token ? 'Logged In' : 'Guest'}`);
    if (token) {
      setIsLoggedIn(true);
    }
  }, []);

  const onNav = (newPage, data = {}) => {
    console.log(`[Nav] Going to: ${newPage}`);
    setActiveTab(newPage);

    if (newPage === "guide") {
      setActiveTab("home");
      setPage("home");
      setPageData({});
      setTimeout(() => {
        const guideSection = document.getElementById("guide-section");
        if (guideSection) guideSection.scrollIntoView({ behavior: "smooth" });
      }, 100);
      return;
    }

    if (newPage === "contact") {
      setTimeout(() => {
        const footerSection = document.getElementById("footer-section");
        if (footerSection) {
          footerSection.scrollIntoView({ behavior: "smooth" });
        } else {
          window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
        }
      }, 100);
      return;
    }

    // 2. ด่านตรวจคนเข้าเมือง (Route Guard)
    const protectedPages = [
      "detail", "datepicker", "cart", "checkout", "account", "favorites", "admin-cameras"
    ];

    if (protectedPages.includes(newPage)) {
      const token = localStorage.getItem("token");
      if (!token) {
        console.warn(`[Nav Guard] Blocked access to '${newPage}' (No Token)`);
        alert("กรุณาเข้าสู่ระบบก่อนทำรายการครับ 🔒");
        setActiveTab("login");
        setPage("login");
        window.scrollTo(0, 0);
        return;
      }
    }

    setPage(newPage);
    setPageData(data);
    window.scrollTo(0, 0);
  };

  const handleLogin = () => {
    console.log("[Auth Action] Logged In");
    setIsLoggedIn(true);
    onNav("home");
  };

  const handleLogout = () => {
    console.log("[Auth Action] Logged Out");
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    onNav("home");
  };

  const renderPage = () => {
    switch (page) {
      case "admin-cameras": return <AdminCameras onNav={onNav} />;
      case "home": return <Home onNav={onNav} />;
      case "products": return <Products onNav={onNav} filterTypeInit={pageData.filterType} />;
      case "detail": return <ProductDetail camera={pageData.camera} onNav={onNav} setCartItems={setCartItems} favorites={favorites} setFavorites={setFavorites} />;
      case "datepicker": return <DatePicker camera={pageData.camera} onNav={onNav} setCartItems={setCartItems} />;
      case "cart": return <Cart cartItems={cartItems} setCartItems={setCartItems} onNav={onNav} />;
      case "checkout": return <Checkout cartItems={cartItems} onNav={onNav} />;
      case "account": return <Account onNav={onNav} onLogout={handleLogout} />;
      case "login": return <Login onNav={onNav} onLogin={handleLogin} />;
      case "register": return <Register onNav={onNav} onLogin={handleLogin} />;
      case "favorites": return <Favorites favorites={favorites} onNav={onNav} />;
      default: return <Home onNav={onNav} />;
    }
  };

  return (
    <div style={{ fontFamily: font, background: "#1e2032", minHeight: "100vh" }}>
      <Navbar
        onNav={onNav}
        cartCount={cartItems.length}
        favoritesCount={favorites.length}
        activeTab={activeTab}
        isLoggedIn={isLoggedIn}
        onLogout={handleLogout}
      />
      {renderPage()}
    </div>
  );
}