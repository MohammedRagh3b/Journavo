import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import http from "../../connection/http";

const STATUS_CONFIG = {
  Pending:   { bg: "#FEF9C3", text: "#713F12", dot: "#EAB308",  icon: "⏳", label: "Pending Review" },
  Confirmed: { bg: "#DCFCE7", text: "#166534", dot: "#22C55E",  icon: "✅", label: "Confirmed" },
  Cancelled: { bg: "#FEE2E2", text: "#991B1B", dot: "#EF4444",  icon: "❌", label: "Cancelled" },
  Refunded:  { bg: "#F3E8FF", text: "#6B21A8", dot: "#A855F7",  icon: "💜", label: "Refunded" },
};

const PAYMENT_CONFIG = {
  Paid:     { bg: "#DCFCE7", text: "#166534" },
  Refunded: { bg: "#F3E8FF", text: "#6B21A8" },
  Pending:  { bg: "#FEF9C3", text: "#713F12" },
};

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-EG", { day: "numeric", month: "short", year: "numeric" });
}

function StatusBadge({ status }) {
  const c = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "5px",
      background: c.bg, color: c.text,
      padding: "4px 12px", borderRadius: "30px",
      fontSize: "12px", fontWeight: "700",
    }}>
      <span style={{ width: "6px", height: "6px", borderRadius: "50%",
        background: c.dot, display: "inline-block" }} />
      {c.icon} {c.label}
    </span>
  );
}

function BookingCard({ booking, idx }) {
  const [open, setOpen] = useState(false);
  const sc = STATUS_CONFIG[booking.status] || STATUS_CONFIG.Pending;
  const pc = PAYMENT_CONFIG[booking.paymentStatus] || PAYMENT_CONFIG.Pending;

  return (
    <div style={{
      background: "#fff", borderRadius: "20px",
      boxShadow: "0 2px 16px rgba(0,0,0,0.06)",
      border: `1.5px solid ${open ? sc.dot + "55" : "#F1F5F9"}`,
      overflow: "hidden",
      animation: `bFadeUp .4s ease ${idx * 0.07}s both`,
      transition: "border-color .3s",
    }}>
      {/* Card Header */}
      <div
        onClick={() => setOpen(!open)}
        style={{
          display: "flex", alignItems: "center", gap: "14px",
          padding: "16px 20px", cursor: "pointer",
          background: open ? "#FAFBFF" : "#fff",
        }}
      >
        {/* Trip image */}
        <div style={{ width: "64px", height: "54px", borderRadius: "12px",
          overflow: "hidden", flexShrink: 0, background: "#F1F5F9" }}>
          {booking.tripImage ? (
            <img src={booking.tripImage} alt={booking.tripTitle}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              onError={(e) => { e.target.style.display = "none"; }} />
          ) : (
            <div style={{ width: "100%", height: "100%", display: "flex",
              alignItems: "center", justifyContent: "center", fontSize: "22px" }}>✈️</div>
          )}
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: "800", fontSize: "15px", color: "#0F172A",
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {booking.tripTitle}
          </div>
          <div style={{ fontSize: "12px", color: "#64748B", marginTop: "2px" }}>
            {booking.tripLocation && `📍 ${booking.tripLocation} · `}
            {booking.guests} guest{booking.guests > 1 ? "s" : ""} · {booking.travelClass}
          </div>
          <div style={{ fontSize: "11px", color: "#94A3B8", marginTop: "2px" }}>
            Booked {formatDate(booking.createdAt)}
          </div>
        </div>

        {/* Right side */}
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div style={{ fontWeight: "800", fontSize: "15px", color: "#0F172A" }}>
            {booking.totalAmount?.toLocaleString()} EGP
          </div>
          <div style={{ marginTop: "4px" }}>
            <StatusBadge status={booking.status} />
          </div>
        </div>

        {/* Chevron */}
        <div style={{ fontSize: "18px", color: "#94A3B8",
          transform: open ? "rotate(180deg)" : "rotate(0deg)",
          transition: "transform .3s", marginLeft: "4px" }}>⌄</div>
      </div>

      {/* Expanded Details */}
      {open && (
        <div style={{ padding: "0 20px 20px", borderTop: "1px solid #F1F5F9" }}>
          <div style={{ paddingTop: "16px", display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(160px,1fr))", gap: "14px" }}>
            {[
              ["Booking ID", "#" + booking._id?.slice(-8).toUpperCase()],
              ["Check-in",   formatDate(booking.checkIn)],
              ["Check-out",  formatDate(booking.checkOut)],
              ["Travel Class", booking.travelClass],
              ["Guests",     booking.guests],
              ["Price/person", `${booking.price?.toLocaleString()} EGP`],
              ["Total Paid", `${booking.totalAmount?.toLocaleString()} EGP`],
              ["Payment",    booking.paymentMethod],
              ["Card",       `•••• ${booking.cardLast4}`],
            ].map(([k, v]) => (
              <div key={k}>
                <div style={{ fontSize: "10px", fontWeight: "700", color: "#94A3B8",
                  letterSpacing: ".6px", textTransform: "uppercase" }}>{k}</div>
                <div style={{ fontSize: "13px", fontWeight: "700", color: "#0F172A",
                  marginTop: "2px" }}>{v}</div>
              </div>
            ))}

            {/* Payment status */}
            <div>
              <div style={{ fontSize: "10px", fontWeight: "700", color: "#94A3B8",
                letterSpacing: ".6px", textTransform: "uppercase" }}>Payment Status</div>
              <span style={{ display: "inline-block", marginTop: "4px",
                background: pc.bg, color: pc.text,
                padding: "3px 10px", borderRadius: "20px",
                fontSize: "12px", fontWeight: "700" }}>
                {booking.paymentStatus}
              </span>
            </div>
          </div>

          {/* Special requests */}
          {booking.requests && (
            <div style={{ marginTop: "14px", background: "#F8FAFC", borderRadius: "10px",
              padding: "10px 14px" }}>
              <div style={{ fontSize: "11px", fontWeight: "700", color: "#94A3B8",
                letterSpacing: ".5px", marginBottom: "4px" }}>SPECIAL REQUESTS</div>
              <div style={{ fontSize: "13px", color: "#374151" }}>{booking.requests}</div>
            </div>
          )}

          {/* Status timeline */}
          <div style={{ marginTop: "16px" }}>
            <div style={{ fontSize: "11px", fontWeight: "700", color: "#94A3B8",
              letterSpacing: ".5px", marginBottom: "10px" }}>BOOKING TIMELINE</div>
            <div style={{ display: "flex", gap: "0", alignItems: "center" }}>
              {["Pending", "Confirmed"].map((s, i) => {
                const reached = booking.status === "Confirmed" ? i <= 1
                  : booking.status === "Pending" ? i === 0
                  : false;
                const cancelled = ["Cancelled","Refunded"].includes(booking.status);
                const sc2 = STATUS_CONFIG[s];
                return (
                  <div key={s} style={{ display: "flex", alignItems: "center" }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                      <div style={{
                        width: "28px", height: "28px", borderRadius: "50%",
                        background: cancelled ? "#F1F5F9"
                          : reached ? sc2.dot : "#E2E8F0",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "13px", border: `2px solid ${cancelled ? "#E2E8F0" : reached ? sc2.dot : "#E2E8F0"}`,
                      }}>
                        {reached && !cancelled ? "✓" : i + 1}
                      </div>
                      <span style={{ fontSize: "10px", color: reached && !cancelled ? sc2.text : "#94A3B8",
                        fontWeight: "700" }}>{s}</span>
                    </div>
                    {i < 1 && (
                      <div style={{ width: "60px", height: "2px", margin: "0 4px", marginBottom: "18px",
                        background: booking.status === "Confirmed" ? "#22C55E" : "#E2E8F0" }} />
                    )}
                  </div>
                );
              })}
              {["Cancelled","Refunded"].includes(booking.status) && (
                <div style={{ marginLeft: "12px", display: "flex", flexDirection: "column",
                  alignItems: "center", gap: "4px" }}>
                  <div style={{ width: "28px", height: "28px", borderRadius: "50%",
                    background: STATUS_CONFIG[booking.status]?.dot, border: "2px solid " + STATUS_CONFIG[booking.status]?.dot,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "13px", color: "#fff" }}>
                    {STATUS_CONFIG[booking.status]?.icon}
                  </div>
                  <span style={{ fontSize: "10px", color: STATUS_CONFIG[booking.status]?.text,
                    fontWeight: "700" }}>{booking.status}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MyBookings() {
  const { user, isLogin } = useContext(UserContext);
  const navigate          = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState("all");

  useEffect(() => {
    if (!isLogin || user?.role !== "user") { navigate("/login"); return; }
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem("token");
      const res   = await http.client.get("/bookings/mine", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBookings(res.data.data || []);
    } catch { setBookings([]); }
    finally  { setLoading(false); }
  };

  const filtered = filter === "all"
    ? bookings
    : bookings.filter((b) => b.status === filter);

  const counts = {
    all:       bookings.length,
    Pending:   bookings.filter((b) => b.status === "Pending").length,
    Confirmed: bookings.filter((b) => b.status === "Confirmed").length,
    Refunded:  bookings.filter((b) => b.status === "Refunded").length,
    Cancelled: bookings.filter((b) => b.status === "Cancelled").length,
  };

  const totalSpent = bookings
    .filter((b) => b.paymentStatus === "Paid")
    .reduce((s, b) => s + (b.totalAmount || 0), 0);

  return (
    <>
      <style>{`
        @keyframes bFadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes bSpin   { to{transform:rotate(360deg)} }
      `}</style>

      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg,#EFF6FF 0%,#F0F9FF 100%)",
        paddingTop: "96px", paddingBottom: "60px",
        fontFamily: "'Segoe UI',system-ui,sans-serif",
      }}>
        <div style={{ maxWidth: "800px", margin: "0 auto", padding: "0 16px" }}>

          {/* Header */}
          <div style={{ marginBottom: "28px" }}>
            <button onClick={() => navigate("/profile")}
              style={{ background: "none", border: "none", cursor: "pointer",
                color: "#6366F1", fontSize: "13px", fontWeight: "700",
                display: "flex", alignItems: "center", gap: "5px", marginBottom: "12px" }}>
              ← Back to Profile
            </button>
            <h1 style={{ margin: 0, fontSize: "28px", fontWeight: "900", color: "#0F172A" }}>
              📋 My Bookings
            </h1>
            <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#64748B" }}>
              Track all your reservations in one place
            </p>
          </div>

          {/* Stats row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(130px,1fr))",
            gap: "12px", marginBottom: "24px" }}>
            {[
              { label: "Total Bookings", val: counts.all,       color: "#6366F1", bg: "#EEF2FF" },
              { label: "Confirmed",      val: counts.Confirmed, color: "#22C55E", bg: "#DCFCE7" },
              { label: "Pending",        val: counts.Pending,   color: "#EAB308", bg: "#FEF9C3" },
              { label: "Total Spent",    val: `${totalSpent.toLocaleString()} EGP`, color: "#0EA5E9", bg: "#E0F2FE" },
            ].map((s) => (
              <div key={s.label} style={{ background: s.bg, borderRadius: "16px",
                padding: "14px 16px", border: `1px solid ${s.color}30` }}>
                <div style={{ fontSize: "20px", fontWeight: "900", color: s.color }}>{s.val}</div>
                <div style={{ fontSize: "11px", fontWeight: "700", color: "#6B7280", marginTop: "2px" }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Filter tabs */}
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
            {[
              { id: "all",       label: `All (${counts.all})` },
              { id: "Pending",   label: `⏳ Pending (${counts.Pending})` },
              { id: "Confirmed", label: `✅ Confirmed (${counts.Confirmed})` },
              { id: "Cancelled", label: `❌ Cancelled (${counts.Cancelled})` },
              { id: "Refunded",  label: `💜 Refunded (${counts.Refunded})` },
            ].map((t) => (
              <button key={t.id} onClick={() => setFilter(t.id)}
                style={{
                  padding: "8px 16px", borderRadius: "20px", border: "1.5px solid",
                  borderColor: filter === t.id ? "#6366F1" : "#E2E8F0",
                  background:  filter === t.id ? "#EEF2FF" : "#fff",
                  color:       filter === t.id ? "#4F46E5" : "#64748B",
                  fontSize: "12px", fontWeight: "700", cursor: "pointer",
                  transition: "all .2s",
                }}>
                {t.label}
              </button>
            ))}
          </div>

          {/* Content */}
          {loading ? (
            <div style={{ textAlign: "center", padding: "60px 0" }}>
              <div style={{ width: "36px", height: "36px", borderRadius: "50%",
                border: "3px solid #E2E8F0", borderTopColor: "#6366F1",
                animation: "bSpin 1s linear infinite", margin: "0 auto 12px" }} />
              <p style={{ color: "#94A3B8", fontSize: "14px" }}>Loading your bookings...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px",
              background: "#fff", borderRadius: "20px", border: "2px dashed #E2E8F0" }}>
              <div style={{ fontSize: "48px", marginBottom: "12px" }}>✈️</div>
              <h3 style={{ margin: "0 0 8px", color: "#0F172A", fontSize: "18px", fontWeight: "800" }}>
                {filter === "all" ? "No bookings yet" : `No ${filter} bookings`}
              </h3>
              <p style={{ color: "#94A3B8", fontSize: "13px", margin: "0 0 20px" }}>
                {filter === "all"
                  ? "Start exploring and book your first trip!"
                  : "No bookings with this status found."}
              </p>
              {filter === "all" && (
                <button onClick={() => navigate("/Services")}
                  style={{ padding: "11px 24px", borderRadius: "12px", border: "none",
                    background: "linear-gradient(135deg,#6366f1,#3b82f6)", color: "#fff",
                    fontWeight: "700", fontSize: "13px", cursor: "pointer" }}>
                  Explore Services →
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {filtered.map((b, idx) => (
                <BookingCard key={b._id} booking={b} idx={idx} />
              ))}
            </div>
          )}

          {/* Refresh */}
          {!loading && bookings.length > 0 && (
            <div style={{ textAlign: "center", marginTop: "24px" }}>
              <button onClick={fetchBookings}
                style={{ background: "none", border: "1.5px solid #E2E8F0",
                  borderRadius: "12px", padding: "9px 20px",
                  color: "#64748B", fontSize: "12px", fontWeight: "700", cursor: "pointer" }}>
                ↻ Refresh
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
