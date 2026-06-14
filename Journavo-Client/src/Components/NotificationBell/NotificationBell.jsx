import { useState, useEffect, useRef, useContext } from "react";
import { io } from "socket.io-client";
import { UserContext } from "../../Context/UserContext";
import http from "../../connection/http";

const SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:3000";

const TYPE_COLORS = {
  booking: { bg: "#EEF2FF", icon: "📋", accent: "#6366F1" },
  refund:  { bg: "#F3E8FF", icon: "💜", accent: "#A855F7" },
  info:    { bg: "#F0F9FF", icon: "ℹ️",  accent: "#0EA5E9" },
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function NotificationBell() {
  const { user, isLogin }            = useContext(UserContext);
  const [notifs, setNotifs]          = useState([]);
  const [unread, setUnread]          = useState(0);
  const [open, setOpen]              = useState(false);
  const [loading, setLoading]        = useState(false);
  const [toastNotif, setToastNotif]  = useState(null);
  const socketRef = useRef(null);
  const dropRef   = useRef(null);
  const token     = localStorage.getItem("token");

  // ── Connect socket ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isLogin || user?.role !== "user" || !user?._id) return;

    // Fetch existing notifications
    fetchNotifications();

    // Connect socket
    socketRef.current = io(SERVER_URL, { transports: ["websocket", "polling"] });

    socketRef.current.on("connect", () => {
      socketRef.current.emit("register", user._id);
    });

    // Real-time new notification
    socketRef.current.on("new_notification", (notif) => {
      setNotifs((prev) => [notif, ...prev]);
      setUnread((prev) => prev + 1);
      // Show toast popup
      setToastNotif(notif);
      setTimeout(() => setToastNotif(null), 5000);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [isLogin, user?._id]);

  // ── Close dropdown on outside click ───────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await http.client.get("/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifs(res.data.data || []);
      setUnread(res.data.unreadCount || 0);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  const markAllRead = async () => {
    try {
      await http.client.patch("/notifications/read-all/all", {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnread(0);
    } catch { /* silent */ }
  };

  const markOneRead = async (id) => {
    try {
      await http.client.patch(`/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifs((prev) => prev.map((n) => n._id === id ? { ...n, read: true } : n));
      setUnread((prev) => Math.max(0, prev - 1));
    } catch { /* silent */ }
  };

  if (!isLogin || user?.role !== "user") return null;

  return (
    <>
      {/* ── Toast popup (top-right) ───────────────────────────────────────── */}
      {toastNotif && (
        <div
          onClick={() => setToastNotif(null)}
          style={{
            position: "fixed", bottom: "24px", right: "24px", zIndex: 9999,
            background: "#fff", borderRadius: "16px", padding: "14px 18px",
            boxShadow: "0 12px 40px rgba(0,0,0,0.15)",
            border: "1px solid #E2E8F0", maxWidth: "320px", cursor: "pointer",
            animation: "nSlideIn .4s cubic-bezier(0.34,1.56,0.64,1)",
            display: "flex", alignItems: "flex-start", gap: "12px",
          }}>
          <span style={{ fontSize: "22px", flexShrink: 0 }}>
            {TYPE_COLORS[toastNotif.type]?.icon || "🔔"}
          </span>
          <div>
            <div style={{ fontWeight: "800", fontSize: "13px", color: "#0F172A", marginBottom: "3px" }}>
              {toastNotif.title}
            </div>
            <div style={{ fontSize: "12px", color: "#64748B", lineHeight: 1.5 }}>
              {toastNotif.message}
            </div>
          </div>
          <button onClick={(e) => { e.stopPropagation(); setToastNotif(null); }}
            style={{ background: "none", border: "none", cursor: "pointer",
              color: "#94A3B8", fontSize: "16px", lineHeight: 1, padding: 0, flexShrink: 0 }}>×</button>
        </div>
      )}

      {/* ── Bell button ───────────────────────────────────────────────────── */}
      <div ref={dropRef} style={{ position: "relative" }}>
        <button
          onClick={() => { setOpen(!open); if (!open) fetchNotifications(); }}
          style={{
            position: "relative", background: "none", border: "none",
            cursor: "pointer", padding: "4px", fontSize: "20px",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
          title="Notifications"
        >
          🔔
          {unread > 0 && (
            <span style={{
              position: "absolute", top: "-2px", right: "-2px",
              background: "#EF4444", color: "#fff", fontSize: "9px",
              fontWeight: "900", borderRadius: "50%",
              width: "16px", height: "16px",
              display: "flex", alignItems: "center", justifyContent: "center",
              border: "1.5px solid #fff",
              animation: "nPulse 2s ease infinite",
            }}>
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>

        {/* ── Dropdown ────────────────────────────────────────────────────── */}
        {open && (
          <div style={{
            position: "absolute", top: "calc(100% + 10px)", right: 0,
            width: "360px", maxWidth: "calc(100vw - 32px)",
            background: "#fff", borderRadius: "20px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.14)",
            border: "1px solid #E2E8F0", zIndex: 9000,
            overflow: "hidden",
            animation: "nDropIn .25s ease",
          }}>
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "14px 18px", borderBottom: "1px solid #F1F5F9",
              background: "linear-gradient(135deg,#EEF2FF,#F0F9FF)" }}>
              <div style={{ fontWeight: "800", fontSize: "14px", color: "#0F172A",
                display: "flex", alignItems: "center", gap: "6px" }}>
                🔔 Notifications
                {unread > 0 && (
                  <span style={{ background: "#EF4444", color: "#fff",
                    fontSize: "10px", fontWeight: "900",
                    padding: "1px 7px", borderRadius: "20px" }}>{unread}</span>
                )}
              </div>
              {unread > 0 && (
                <button onClick={markAllRead}
                  style={{ background: "none", border: "none", cursor: "pointer",
                    color: "#6366F1", fontSize: "12px", fontWeight: "700" }}>
                  Mark all read
                </button>
              )}
            </div>

            {/* List */}
            <div style={{ maxHeight: "380px", overflowY: "auto" }}>
              {loading ? (
                <div style={{ textAlign: "center", padding: "30px",
                  color: "#94A3B8", fontSize: "13px" }}>Loading...</div>
              ) : notifs.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px 20px" }}>
                  <div style={{ fontSize: "36px", marginBottom: "8px" }}>🔕</div>
                  <p style={{ color: "#94A3B8", fontSize: "13px", margin: 0 }}>
                    No notifications yet
                  </p>
                </div>
              ) : (
                notifs.map((n) => {
                  const tc = TYPE_COLORS[n.type] || TYPE_COLORS.info;
                  return (
                    <div
                      key={n._id}
                      onClick={() => !n.read && markOneRead(n._id)}
                      style={{
                        display: "flex", gap: "12px", padding: "13px 18px",
                        borderBottom: "1px solid #F8FAFC",
                        background: n.read ? "#fff" : tc.bg,
                        cursor: n.read ? "default" : "pointer",
                        transition: "background .2s",
                      }}
                    >
                      <span style={{ fontSize: "20px", flexShrink: 0, marginTop: "1px" }}>{tc.icon}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: n.read ? "600" : "800",
                          fontSize: "13px", color: "#0F172A" }}>{n.title}</div>
                        <div style={{ fontSize: "12px", color: "#64748B",
                          lineHeight: 1.5, marginTop: "2px" }}>{n.message}</div>
                        <div style={{ fontSize: "10px", color: "#94A3B8", marginTop: "4px" }}>
                          {timeAgo(n.createdAt)}
                        </div>
                      </div>
                      {!n.read && (
                        <div style={{ width: "8px", height: "8px", borderRadius: "50%",
                          background: tc.accent, flexShrink: 0, marginTop: "4px" }} />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes nSlideIn { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes nDropIn  { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes nPulse   { 0%,100%{transform:scale(1)} 50%{transform:scale(1.2)} }
      `}</style>
    </>
  );
}
