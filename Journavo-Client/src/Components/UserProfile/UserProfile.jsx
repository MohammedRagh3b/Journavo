import { useContext } from "react";
import { UserContext } from "../../Context/UserContext";
import { useNavigate } from "react-router-dom";
import {
  Phone,
  Mail,
  ShoppingCart,
  Heart,
  LogOut,
} from "lucide-react";
import { logout } from "../../connection/services";
import Recommendations from "../Recommendations/Recommendations";
export default function UserProfile() {
  const { user, isLogin, setLogin, setLoading, setAnimate } =
    useContext(UserContext);
  const navigate = useNavigate();

  if (!isLogin || user?.role !== "user") {
    navigate("/login");
    return null;
  }

  const handleLogout = () => {
    setLoading(true);
    setAnimate(true);
    logout("/user/logout", setLogin, navigate, setLoading, setAnimate);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 pt-24 pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Profile Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {/* Avatar */}
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl w-20 h-20 flex items-center justify-center text-3xl font-bold shadow flex-shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            {/* Info */}
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-800">{user?.name}</h1>
              <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
                <span className="flex items-center gap-1.5">
                  <Mail size={14} />
                  {user?.email}
                </span>
                {user?.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone size={14} />
                    {user?.phone}
                  </span>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="flex gap-4 sm:gap-6">
              <div
                className="flex flex-col items-center cursor-pointer hover:text-blue-600 transition"
                onClick={() => navigate("/Wishlist")}
              >
                <div className="flex items-center gap-1 text-pink-500 font-bold text-xl">
                  <Heart size={18} />
                  {user?.wishlist?.length || 0}
                </div>
                <span className="text-xs text-gray-400 mt-0.5">Wishlist</span>
              </div>
              <div
                className="flex flex-col items-center cursor-pointer hover:text-blue-600 transition"
                onClick={() => navigate("/MyBookings")}
              >
                <div className="flex items-center gap-1 text-blue-500 font-bold text-xl">
                  <ShoppingCart size={18} />
                  {user?.cart?.length || 0}
                </div>
                <span className="text-xs text-gray-400 mt-0.5">Bookings</span>
              </div>
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium px-4 py-2 rounded-xl transition"
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>

        {/* AI Recommendations Section */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <Recommendations />
        </div>
      </div>
    </div>
  );
}
