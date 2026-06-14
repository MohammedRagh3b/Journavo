import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import { removeItemFromCart } from "../../connection/services";

const CartPage = () => {
  const navigate = useNavigate();
  const { user, setUser, setLoading, setAnimate, setDetails, isLogin } =
    useContext(UserContext);

  // Modal: which item to book
  const [pickModal, setPickModal] = useState(false);

  const handleRemove = (id) => {
    setLoading(true);
    setAnimate(true);
    removeItemFromCart(
      `/user/removeItemFromCart/${id}`,
      setUser,
      setLoading,
      setAnimate
    );
  };

  const total = (user.cart || []).reduce((sum, item) => {
    const cleanPrice = parseFloat(String(item.price).replace(/,/g, "").trim());
    return sum + (isNaN(cleanPrice) ? 0 : cleanPrice);
  }, 0);

  // Navigate to booking for a specific item
  const goBookItem = (item) => {
    localStorage.setItem("details", JSON.stringify(item));
    setDetails(item);
    navigate("/Booking");
  };

  // Called when "Confirm Booking" is pressed
  const handleConfirmBooking = () => {
    if (!user.cart || user.cart.length === 0) return;
    if (user.cart.length === 1) {
      // Only one item — go directly
      goBookItem(user.cart[0]);
    } else {
      // Multiple items — show picker modal
      setPickModal(true);
    }
  };

  return (
    <div className="pt-32 min-h-screen bg-gradient-to-b from-blue-50 to-white px-4 sm:px-8 md:px-12 lg:px-24 animate-fade-in">
      <h1 className="text-3xl md:text-4xl font-bold text-blue-800 text-center mb-8">
        Your Booking Cart
      </h1>

      <div className="overflow-x-auto mb-10">
        <table className="w-full bg-white border border-gray-200 shadow-md rounded-xl overflow-hidden text-sm md:text-base">
          <thead>
            <tr className="bg-blue-100 text-blue-800 text-center">
              <th className="p-4">Image</th>
              <th className="p-4">Title</th>
              <th className="p-4">Date</th>
              <th className="p-4">Price (EGP)</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="text-center">
            {isLogin &&
              (user.cart || []).map((item, id) => (
                <tr
                  key={id}
                  className="border-t border-gray-200 hover:bg-blue-50"
                >
                  <td className="p-4">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-16 h-12 sm:w-20 sm:h-16 object-cover rounded"
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  </td>
                  <td className="p-4 font-medium text-gray-800">{item.title}</td>
                  <td className="p-4 text-gray-600">{item.date || "—"}</td>
                  <td className="p-4 font-semibold text-blue-700">{item.price}</td>
                  <td className="p-4">
                    <div className="flex gap-2 justify-center flex-wrap">
                      {/* Book this item directly */}
                      <button
                        onClick={() => goBookItem(item)}
                        className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-4 py-2 rounded text-xs sm:text-sm font-medium transition"
                      >
                        Book
                      </button>
                      <button
                        onClick={() => handleRemove(item._id)}
                        className="bg-red-100 hover:bg-red-200 text-red-600 px-4 py-2 rounded text-xs sm:text-sm font-medium transition"
                      >
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>

        {(!user.cart || user.cart.length === 0) && (
          <p className="text-center text-gray-400 text-lg mt-10">
            Your cart is empty.
          </p>
        )}
      </div>

      {user.cart && user.cart.length > 0 && (
        <div className="w-full max-w-md mx-auto bg-white rounded-xl shadow-md p-6 text-center space-y-4 hover:scale-105 transition-transform duration-300">
          <h3 className="text-xl font-bold text-gray-700">Total: {total} EGP</h3>
          <button
            onClick={handleConfirmBooking}
            className="w-full max-w-xs md:max-w-sm mx-auto py-3 sm:py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300 transition-all duration-300 block"
          >
            Confirm Booking
          </button>
        </div>
      )}

      {/* ── Pick Item Modal (shown when cart has >1 items) ─────────────────── */}
      {pickModal && (
        <div
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
            zIndex: 1000, display: "flex", alignItems: "center",
            justifyContent: "center", padding: "16px",
          }}
          onClick={() => setPickModal(false)}
        >
          <div
            style={{
              background: "#fff", borderRadius: "20px", padding: "28px 24px",
              width: "100%", maxWidth: "460px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ margin: "0 0 6px", fontSize: "18px", fontWeight: "800", color: "#1E3A5F" }}>
              📋 Which trip would you like to book?
            </h3>
            <p style={{ margin: "0 0 18px", fontSize: "13px", color: "#6B7280" }}>
              Select one item to proceed with booking and payment.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {(user.cart || []).map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => { setPickModal(false); goBookItem(item); }}
                  style={{
                    display: "flex", alignItems: "center", gap: "12px",
                    padding: "12px 14px", borderRadius: "12px",
                    border: "1.5px solid #E2E8F0", background: "#F8FAFC",
                    cursor: "pointer", textAlign: "left",
                    transition: "all .2s",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#EFF6FF"; e.currentTarget.style.borderColor = "#3B82F6"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "#F8FAFC"; e.currentTarget.style.borderColor = "#E2E8F0"; }}
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.title}
                      style={{ width: "52px", height: "42px", borderRadius: "8px", objectFit: "cover", flexShrink: 0 }}
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  )}
                  <div>
                    <div style={{ fontWeight: "700", fontSize: "14px", color: "#0F172A" }}>
                      {item.title || item.name || "Unnamed item"}
                    </div>
                    <div style={{ fontSize: "12px", color: "#6B7280" }}>
                      {item.price} EGP · {item.category || ""}
                    </div>
                  </div>
                  <span style={{ marginLeft: "auto", fontSize: "18px" }}>→</span>
                </button>
              ))}
            </div>

            <button
              onClick={() => setPickModal(false)}
              style={{
                marginTop: "16px", width: "100%", padding: "11px",
                borderRadius: "12px", border: "1.5px solid #E2E8F0",
                background: "#fff", color: "#6B7280",
                fontWeight: "700", fontSize: "13px", cursor: "pointer",
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
