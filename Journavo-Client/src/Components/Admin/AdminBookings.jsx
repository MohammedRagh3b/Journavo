import { useEffect, useState, useContext } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import http from "../../connection/http";

const STATUS_COLORS = {
  Pending:   { bg: "#FEF9C3", text: "#713F12", dot: "#EAB308" },
  Confirmed: { bg: "#DCFCE7", text: "#166534", dot: "#22C55E" },
  Cancelled: { bg: "#FEE2E2", text: "#991B1B", dot: "#EF4444" },
  Refunded:  { bg: "#F3E8FF", text: "#6B21A8", dot: "#A855F7" },
};

const PAYMENT_COLORS = {
  Paid:     { bg: "#DCFCE7", text: "#166534" },
  Refunded: { bg: "#F3E8FF", text: "#6B21A8" },
  Pending:  { bg: "#FEF9C3", text: "#713F12" },
};

const STATUS_LIST = ["Pending", "Confirmed", "Cancelled", "Refunded"];

const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` });

const AdminBookings = () => {
  const { users, setUsers } = useContext(UserContext);
  const [bookings, setBookings] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("newBookings");

  // Search & filter
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Status update modal
  const [modal, setModal] = useState(null); // { booking, type: "status"|"refund" }
  const [newStatus, setNewStatus] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ── Fetch all data ─────────────────────────────────────────────────────────
  const fetchAll = async () => {
    try {
      const [usersRes, feedbackRes, bookingsRes] = await Promise.all([
        http.client.get("/admin/all", { headers: authHeader() }),
        http.client.get("/admin/feedbacks", { headers: authHeader() }).catch(() => ({ data: { data: [] } })),
        http.client.get("/bookings/admin/all", { headers: authHeader() }).catch(() => ({ data: { data: [] } })),
      ]);
      setUsers(usersRes.data.data || []);
      setFeedbacks(feedbackRes.data.data || []);
      setBookings(bookingsRes.data.data || []);
    } catch (e) {
      console.log("Fetch error:", e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  // ── Search in new bookings ─────────────────────────────────────────────────
  const fetchWithSearch = async () => {
    try {
      const url = search ? `/bookings/admin/all?search=${encodeURIComponent(search)}` : "/bookings/admin/all";
      const res = await http.client.get(url, { headers: authHeader() });
      setBookings(res.data.data || []);
    } catch (e) {
      console.log(e.message);
    }
  };

  useEffect(() => {
    if (activeTab === "newBookings") fetchWithSearch();
  }, [search, activeTab]);

  // ── Status update ──────────────────────────────────────────────────────────
  const handleStatusUpdate = async () => {
    if (!newStatus || !modal) return;
    setActionLoading(true);
    try {
      await http.client.patch(`/bookings/admin/${modal.booking._id}/status`,
        { status: newStatus }, { headers: authHeader() });
      setBookings(prev => prev.map(b =>
        b._id === modal.booking._id ? { ...b, status: newStatus, paymentStatus: newStatus === "Refunded" ? "Refunded" : b.paymentStatus } : b
      ));
      showToast(`✅ Status updated to ${newStatus}`);
      setModal(null);
    } catch (e) {
      showToast("❌ Failed to update status", "error");
    } finally {
      setActionLoading(false);
    }
  };

  // ── Refund ─────────────────────────────────────────────────────────────────
  const handleRefund = async () => {
    if (!modal) return;
    setActionLoading(true);
    try {
      await http.client.patch(`/bookings/admin/${modal.booking._id}/refund`,
        {}, { headers: authHeader() });
      setBookings(prev => prev.map(b =>
        b._id === modal.booking._id ? { ...b, status: "Refunded", paymentStatus: "Refunded" } : b
      ));
      showToast(`💜 Booking refunded for ${modal.booking.userName}`);
      setModal(null);
    } catch (e) {
      showToast("❌ " + (e.response?.data?.message || "Refund failed"), "error");
    } finally {
      setActionLoading(false);
    }
  };

  // ── Legacy bookings from cart ──────────────────────────────────────────────
  const legacyBookings = users.flatMap((u) =>
    (u.cart || []).map((item, idx) => ({
      key: `${u._id}-${idx}`,
      userName: u.name,
      userEmail: u.email,
      itemName: item.name || item.title || "—",
      category: item.category || "—",
      price: item.price || 0,
    }))
  );

  // ── Filter new bookings ────────────────────────────────────────────────────
  const filteredBookings = bookings.filter(b =>
    statusFilter === "all" ? true : b.status === statusFilter
  );

  // ── Stats ──────────────────────────────────────────────────────────────────
  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === "Pending").length,
    confirmed: bookings.filter(b => b.status === "Confirmed").length,
    refunded: bookings.filter(b => b.status === "Refunded").length,
    revenue: bookings.filter(b => b.paymentStatus === "Paid").reduce((s, b) => s + (b.totalAmount || 0), 0),
  };

  return (
    <div className="mt-16 min-h-screen bg-gradient-to-br from-gray-100 to-white py-12 px-4 sm:px-8 md:px-16">
      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: "80px", right: "24px", zIndex: 9999,
          background: toast.type === "error" ? "#EF4444" : "#10B981",
          color: "#fff", padding: "12px 22px", borderRadius: "14px",
          fontSize: "13px", fontWeight: "700", boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
        }}>{toast.msg}</div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Bookings & Feedback</h1>
          <p className="text-gray-500 text-sm mt-1">
            Manage reservations · <span className="font-semibold text-green-600">{stats.total} new bookings</span>
            {" · "}Revenue: <span className="font-semibold text-blue-600">{stats.revenue.toLocaleString()} EGP</span>
          </p>
        </div>
        <Link to="/Admin" className="flex items-center gap-2 bg-white border border-gray-200 text-gray-600 px-4 py-2 rounded-xl shadow-sm hover:bg-gray-50 transition text-sm font-medium">
          ← Back to Dashboard
        </Link>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total", val: stats.total, color: "#6366F1", bg: "#EEF2FF" },
          { label: "Pending", val: stats.pending, color: "#EAB308", bg: "#FEF9C3" },
          { label: "Confirmed", val: stats.confirmed, color: "#22C55E", bg: "#DCFCE7" },
          { label: "Refunded", val: stats.refunded, color: "#A855F7", bg: "#F3E8FF" },
        ].map(s => (
          <div key={s.label} style={{ background: s.bg, borderRadius: "16px", padding: "16px 18px", border: `1px solid ${s.color}30` }}>
            <div style={{ fontSize: "22px", fontWeight: "900", color: s.color }}>{s.val}</div>
            <div style={{ fontSize: "12px", fontWeight: "700", color: "#6B7280" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-3 mb-6 flex-wrap">
        {[
          { id: "newBookings", label: `📋 Newest Bookings (${stats.total})` },
          { id: "legacyBookings", label: `📦 All Bookings (${legacyBookings.length})` },
          { id: "feedback", label: `💬 Feedback (${feedbacks.length})` },
        ].map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`px-5 py-2 rounded-xl font-semibold text-sm transition ${activeTab === t.id ? "bg-indigo-600 text-white shadow" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-48">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-500 border-t-transparent" />
        </div>
      ) : (
        <>
          {/* ── NEW BOOKINGS TAB ─────────────────────────────────────────── */}
          {activeTab === "newBookings" && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              {/* Search + Filter toolbar */}
              <div className="flex flex-wrap gap-3 mb-4">
                <div className="flex-1 relative" style={{ minWidth: "220px" }}>
                  <span style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", fontSize: "15px" }}>🔍</span>
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search by client name, email, or trip..."
                    style={{
                      width: "100%", padding: "10px 12px 10px 36px",
                      borderRadius: "12px", border: "1.5px solid #E2E8F0",
                      fontSize: "13px", outline: "none", background: "#fff",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  style={{ padding: "10px 14px", borderRadius: "12px", border: "1.5px solid #E2E8F0",
                    fontSize: "13px", background: "#fff", cursor: "pointer" }}
                >
                  <option value="all">All Statuses</option>
                  {STATUS_LIST.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>

              {filteredBookings.length === 0 ? (
                <div className="text-center py-20 text-gray-400 text-lg">
                  {search ? "No bookings match your search." : "No bookings yet."}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table style={{ minWidth: "900px", width: "100%", background: "#fff", borderRadius: "20px",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.06)", fontSize: "13px", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ background: "#F8FAFC", borderBottom: "2px solid #E2E8F0" }}>
                        {["#", "Client", "Trip", "Dates", "Guests", "Total", "Payment", "Status", "Actions"].map(h => (
                          <th key={h} style={{ padding: "12px 14px", textAlign: "center", fontWeight: "800",
                            color: "#374151", fontSize: "12px", letterSpacing: ".3px" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.map((b, idx) => {
                        const sc = STATUS_COLORS[b.status] || STATUS_COLORS.Pending;
                        const pc = PAYMENT_COLORS[b.paymentStatus] || PAYMENT_COLORS.Pending;
                        return (
                          <tr key={b._id} style={{ borderBottom: "1px solid #F1F5F9" }}
                            onMouseEnter={e => e.currentTarget.style.background = "#F9FAFB"}
                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                            <td style={{ padding: "12px 14px", textAlign: "center", color: "#9CA3AF" }}>{idx + 1}</td>
                            <td style={{ padding: "12px 14px", textAlign: "center" }}>
                              <div style={{ fontWeight: "700", color: "#0F172A" }}>{b.userName}</div>
                              <div style={{ fontSize: "11px", color: "#6B7280" }}>{b.userEmail}</div>
                            </td>
                            <td style={{ padding: "12px 14px", textAlign: "center" }}>
                              <div style={{ fontWeight: "700", color: "#0F172A" }}>{b.tripTitle}</div>
                              <div style={{ fontSize: "11px", color: "#6B7280" }}>{b.tripLocation}</div>
                            </td>
                            <td style={{ padding: "12px 14px", textAlign: "center", fontSize: "12px", color: "#374151" }}>
                              <div>In: {b.checkIn}</div>
                              <div>Out: {b.checkOut}</div>
                            </td>
                            <td style={{ padding: "12px 14px", textAlign: "center", fontWeight: "600" }}>{b.guests}</td>
                            <td style={{ padding: "12px 14px", textAlign: "center", fontWeight: "800", color: "#059669" }}>
                              {b.totalAmount?.toLocaleString()} EGP
                            </td>
                            <td style={{ padding: "12px 14px", textAlign: "center" }}>
                              <span style={{ background: pc.bg, color: pc.text, padding: "4px 10px",
                                borderRadius: "20px", fontSize: "11px", fontWeight: "700" }}>{b.paymentStatus}</span>
                            </td>
                            <td style={{ padding: "12px 14px", textAlign: "center" }}>
                              <span style={{ background: sc.bg, color: sc.text, padding: "4px 10px",
                                borderRadius: "20px", fontSize: "11px", fontWeight: "700",
                                display: "inline-flex", alignItems: "center", gap: "5px" }}>
                                <span style={{ width: "6px", height: "6px", borderRadius: "50%",
                                  background: sc.dot, display: "inline-block" }}/>
                                {b.status}
                              </span>
                            </td>
                            <td style={{ padding: "12px 14px", textAlign: "center" }}>
                              <div style={{ display: "flex", gap: "6px", justifyContent: "center", flexWrap: "wrap" }}>
                                {/* Change Status */}
                                <button
                                  onClick={() => { setModal({ booking: b, type: "status" }); setNewStatus(b.status); }}
                                  style={{ padding: "6px 12px", borderRadius: "8px", border: "none",
                                    background: "#EEF2FF", color: "#4F46E5", fontSize: "11px",
                                    fontWeight: "700", cursor: "pointer" }}>
                                  ✏️ Status
                                </button>
                                {/* Refund */}
                                {b.paymentStatus !== "Refunded" && (
                                  <button
                                    onClick={() => setModal({ booking: b, type: "refund" })}
                                    style={{ padding: "6px 12px", borderRadius: "8px", border: "none",
                                      background: "#F3E8FF", color: "#7C3AED", fontSize: "11px",
                                      fontWeight: "700", cursor: "pointer" }}>
                                    💜 Refund
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}

          {/* ── LEGACY CART BOOKINGS ─────────────────────────────────────── */}
          {activeTab === "legacyBookings" && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              {legacyBookings.length === 0 ? (
                <div className="text-center py-20 text-gray-400 text-lg">No cart bookings yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-[700px] w-full bg-white border border-gray-200 rounded-2xl shadow-md text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                      <tr>
                        {["#", "User", "Email", "Item", "Category", "Price"].map(h => (
                          <th key={h} className="p-3 text-center">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {legacyBookings.map((b, idx) => (
                        <tr key={b.key} className="border-t border-gray-100 hover:bg-gray-50 transition text-center">
                          <td className="p-3 text-gray-400">{idx + 1}</td>
                          <td className="p-3 font-medium text-gray-800">{b.userName}</td>
                          <td className="p-3 text-gray-600">{b.userEmail}</td>
                          <td className="p-3 text-gray-700">{b.itemName}</td>
                          <td className="p-3"><span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">{b.category}</span></td>
                          <td className="p-3 text-green-700 font-bold">{b.price} EGP</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}

          {/* ── FEEDBACK TAB ─────────────────────────────────────────────── */}
          {activeTab === "feedback" && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              {feedbacks.length === 0 ? (
                <div className="text-center py-20 text-gray-400 text-lg">No feedback messages yet.</div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {feedbacks.map((fb, idx) => (
                    <div key={fb._id || idx} className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-semibold text-gray-800">{fb.name}</p>
                          <p className="text-xs text-gray-400">{fb.email}</p>
                        </div>
                        <span className="text-xs text-gray-400">{fb.createdAt ? new Date(fb.createdAt).toLocaleDateString() : ""}</span>
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed">{fb.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </>
      )}

      {/* ── Status / Refund Modal ──────────────────────────────────────────── */}
      {modal && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000,
          display: "flex", alignItems: "center", justifyContent: "center", padding: "16px",
        }}>
          <div style={{ background: "#fff", borderRadius: "24px", padding: "32px", width: "100%",
            maxWidth: "420px", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            {modal.type === "status" ? (
              <>
                <h3 style={{ margin: "0 0 6px", fontSize: "18px", fontWeight: "800", color: "#0F172A" }}>
                  ✏️ Update Booking Status
                </h3>
                <p style={{ margin: "0 0 20px", fontSize: "12px", color: "#64748B" }}>
                  Booking for <strong>{modal.booking.userName}</strong> · {modal.booking.tripTitle}
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "24px" }}>
                  {STATUS_LIST.map(s => {
                    const sc = STATUS_COLORS[s];
                    return (
                      <label key={s} style={{ display: "flex", alignItems: "center", gap: "10px",
                        padding: "10px 14px", borderRadius: "12px", border: `1.5px solid ${newStatus === s ? sc.dot : "#E2E8F0"}`,
                        background: newStatus === s ? sc.bg : "#FAFAFA", cursor: "pointer" }}>
                        <input type="radio" name="status" value={s} checked={newStatus === s}
                          onChange={() => setNewStatus(s)} style={{ accentColor: sc.dot }} />
                        <span style={{ fontWeight: "700", color: sc.text, fontSize: "13px" }}>{s}</span>
                      </label>
                    );
                  })}
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                  <button onClick={() => setModal(null)} style={{ flex: 1, padding: "12px",
                    borderRadius: "12px", border: "1.5px solid #E2E8F0", background: "#fff",
                    color: "#64748B", fontWeight: "700", cursor: "pointer" }}>Cancel</button>
                  <button onClick={handleStatusUpdate} disabled={actionLoading} style={{ flex: 1, padding: "12px",
                    borderRadius: "12px", border: "none",
                    background: actionLoading ? "#9CA3AF" : "linear-gradient(135deg,#6366f1,#3b82f6)",
                    color: "#fff", fontWeight: "700", cursor: actionLoading ? "not-allowed" : "pointer" }}>
                    {actionLoading ? "Saving..." : "✅ Save Status"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3 style={{ margin: "0 0 6px", fontSize: "18px", fontWeight: "800", color: "#7C3AED" }}>
                  💜 Confirm Refund
                </h3>
                <p style={{ margin: "0 0 8px", fontSize: "13px", color: "#374151" }}>
                  Are you sure you want to refund this booking?
                </p>
                <div style={{ background: "#F3E8FF", borderRadius: "12px", padding: "12px 16px",
                  marginBottom: "20px", fontSize: "13px", color: "#6B21A8" }}>
                  <strong>{modal.booking.userName}</strong> · {modal.booking.tripTitle}<br/>
                  Amount: <strong>{modal.booking.totalAmount?.toLocaleString()} EGP</strong>
                </div>
                <p style={{ fontSize: "12px", color: "#64748B", marginBottom: "20px" }}>
                  ⚠️ This will mark the booking as Refunded and deduct the amount from user revenue. This cannot be undone.
                </p>
                <div style={{ display: "flex", gap: "10px" }}>
                  <button onClick={() => setModal(null)} style={{ flex: 1, padding: "12px",
                    borderRadius: "12px", border: "1.5px solid #E2E8F0", background: "#fff",
                    color: "#64748B", fontWeight: "700", cursor: "pointer" }}>Cancel</button>
                  <button onClick={handleRefund} disabled={actionLoading} style={{ flex: 1, padding: "12px",
                    borderRadius: "12px", border: "none",
                    background: actionLoading ? "#9CA3AF" : "linear-gradient(135deg,#A855F7,#7C3AED)",
                    color: "#fff", fontWeight: "700", cursor: actionLoading ? "not-allowed" : "pointer" }}>
                    {actionLoading ? "Processing..." : "💜 Confirm Refund"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
