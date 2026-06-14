import { useContext, useEffect, useState } from "react";
import logo from "../../assets/Logo.jpg";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import "./Navbar.css";
import { logout } from "../../connection/services";
import Chatbot from "../Chatbot/Chatbot";
import NotificationBell from "../NotificationBell/NotificationBell";

// Helper: read role directly from localStorage (safe fallback)
function getStoredRole() {
  try {
    const u = JSON.parse(localStorage.getItem("user") || "{}");
    return u?.role || null;
  } catch {
    return null;
  }
}

export default function Navbar() {
  const navigate = useNavigate();
  const { isLogin, setLogin, setLoading, setAnimate, user } = useContext(UserContext);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // isAdmin: check context user first, then localStorage as fallback
  const isAdmin =
    user?.role === "admin" || (isLogin && getStoredRole() === "admin");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function SignOut() {
    setLoading(true);
    setAnimate(true);
    if (getStoredRole() === "admin") {
      logout("/admin/logout", setLogin, navigate, setLoading, setAnimate);
    } else {
      logout("/user/logout", setLogin, navigate, setLoading, setAnimate);
    }
  }

  const handleScrollToHome = () => {
    setTimeout(() => navigate("/"), 10);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-50 bg-white transition-all duration-500 ${
          scrolled ? "shadow-md" : ""
        }`}
      >
        <div className="flex items-center justify-between p-4 px-6">
          {/* Logo + Hamburger */}
          <div className="flex justify-between items-center w-full md:w-auto">
            <img
              src={logo}
              onClick={handleScrollToHome}
              width="120px"
              className="h-auto cursor-pointer"
              alt="Logo"
            />
            <button
              className="relative z-50 w-6 h-5 flex flex-col justify-between md:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              <span className={`block h-0.5 bg-gray-800 w-full transition-transform duration-300 ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
              <span className={`block h-0.5 bg-gray-800 w-full transition-opacity duration-300 ${menuOpen ? "opacity-0" : "opacity-100"}`} />
              <span className={`block h-0.5 bg-gray-800 w-full transition-transform duration-300 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
            </button>
          </div>

          {/* Desktop Nav Links */}
          <ul className="hidden md:flex gap-6 text-base font-semibold list-none">
            <li><Link to="/" className="hover:text-blue-600 transition">Home</Link></li>
            <li><Link to="/About" className="hover:text-blue-600 transition">About</Link></li>
            <li><Link to="/Services" className="hover:text-blue-600 transition">Services</Link></li>
            {isLogin && !isAdmin && (
              <>
                <li><Link to="/Wishlist" className="hover:text-blue-600 transition">Wishlist</Link></li>
                
                <li><Link to="/profile" className="hover:text-blue-600 transition">My Profile</Link></li>
              </>
            )}
            {isLogin && isAdmin && (
              <li>
                <Link
                  to="/Admin"
                  className="bg-blue-600 text-white px-4 py-1.5 rounded-lg hover:bg-blue-700 transition text-sm font-bold"
                >
                  🛠 Admin Panel
                </Link>
              </li>
            )}
          </ul>

          {/* Desktop Right: Chatbot + Social + Auth */}
          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-3 text-lg">
              <Chatbot />
              <NotificationBell />
              <i className="fab fa-facebook cursor-pointer hover:text-blue-600 transition"></i>
              <i className="fab fa-linkedin cursor-pointer hover:text-blue-700 transition"></i>
              <i className="fab fa-youtube cursor-pointer hover:text-red-600 transition"></i>
              <i className="fab fa-tiktok cursor-pointer hover:text-black transition"></i>
              <i className="fab fa-twitter cursor-pointer hover:text-sky-500 transition"></i>
            </div>
            <div className="flex gap-3 text-base font-semibold">
              {isLogin ? (
                <button
                  onClick={SignOut}
                  className="text-red-500 hover:text-red-700 transition cursor-pointer"
                >
                  Sign Out
                </button>
              ) : (
                <>
                  <Link to="/login" className="hover:text-blue-600 transition">Login</Link>
                  <Link to="/register" className="hover:text-blue-600 transition">Register</Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Full-Screen Menu */}
        <div
          className={`fixed top-0 left-0 bg-white z-40 flex flex-col items-center justify-center gap-8 text-lg font-semibold md:hidden transition-all duration-300 ${
            menuOpen ? "w-full h-full opacity-100" : "w-0 h-0 opacity-0 overflow-hidden"
          }`}
        >
          {menuOpen && (
            <>
              <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
              <Link to="/About" onClick={() => setMenuOpen(false)}>About</Link>
              <Link to="/Services" onClick={() => setMenuOpen(false)}>Services</Link>
              {isLogin && !isAdmin && (
                <>
                  
                  <Link to="/Wishlist" onClick={() => setMenuOpen(false)}>Wishlist</Link>
                  <Link to="/profile" onClick={() => setMenuOpen(false)}>My Profile</Link>
                </>
              )}
              {isLogin && isAdmin && (
                <Link
                  to="/Admin"
                  onClick={() => setMenuOpen(false)}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg"
                >
                  🛠 Admin Panel
                </Link>
              )}
              {isLogin ? (
                <button
                  onClick={() => { SignOut(); setMenuOpen(false); }}
                  className="text-red-500 cursor-pointer"
                >
                  Sign Out
                </button>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="text-blue-600">Login</Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)} className="text-blue-600">Register</Link>
                </>
              )}
            </>
          )}
        </div>
      </nav>

      {/* Mobile Chatbot Button */}
      <div className="md:hidden fixed bottom-4 right-4 z-50">
        <Chatbot />
      </div>
    </>
  );
}
