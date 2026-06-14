import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import http from "../../connection/http";

const TRAVEL_CLASSES = ["Economy", "Business", "VIP"];

// ── Step Bar ──────────────────────────────────────────────────────────────────
function StepBar({ step }) {
  const steps = ["Trip Details", "Payment", "Confirmation"];
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "36px" }}>
      {steps.map((s, i) => (
        <div key={s} style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
            <div style={{
              width: "36px", height: "36px", borderRadius: "50%",
              background: i < step ? "#10B981" : i === step
                ? "linear-gradient(135deg,#2563eb,#1d4ed8)" : "#E2E8F0",
              color: "#fff", display: "flex", alignItems: "center",
              justifyContent: "center", fontWeight: "800", fontSize: "14px",
              boxShadow: i === step ? "0 4px 14px rgba(37,99,235,0.4)" : "none",
              transition: "all .3s",
            }}>
              {i < step ? "✓" : i + 1}
            </div>
            <span style={{ fontSize: "11px", fontWeight: "700",
              color: i === step ? "#1d4ed8" : i < step ? "#10B981" : "#94A3B8" }}>
              {s}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div style={{ width: "70px", height: "2px",
              background: i < step ? "#10B981" : "#E2E8F0",
              margin: "0 4px", marginBottom: "22px", transition: "background .3s" }} />
          )}
        </div>
      ))}
    </div>
  );
}

// ── Field wrapper ─────────────────────────────────────────────────────────────
function Field({ label, error, children }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: "13px", fontWeight: "700",
        color: "#374151", marginBottom: "6px" }}>{label}</label>
      {children}
      {error && <p style={{ color: "#EF4444", fontSize: "11px", marginTop: "4px" }}>{error}</p>}
    </div>
  );
}

const inp = (err) => ({
  width: "100%", padding: "11px 14px", borderRadius: "10px",
  border: `1.5px solid ${err ? "#EF4444" : "#D1D5DB"}`,
  fontSize: "13px", outline: "none", boxSizing: "border-box",
  background: "#FAFAFA", transition: "border-color .2s",
});

// ── Main ──────────────────────────────────────────────────────────────────────
const Booking = () => {
  const navigate = useNavigate();
  const { details, setDetails, user, setUser } = useContext(UserContext);

  const [step, setStep] = useState(0);

  // Step 0 form
  const [form, setForm] = useState({
    checkIn: "", checkOut: "", guests: "1", travelClass: "Economy", requests: "",
  });
  const [formErrors, setFormErrors] = useState({});

  // Step 1 payment
  const [pay, setPay] = useState({ cardName: "", cardNumber: "", expiry: "", cvv: "", method: "Credit Card" });
  const [payErrors, setPayErrors] = useState({});
  const [paying, setPaying] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (!details || !details._id) {
      const stored = localStorage.getItem("details");
      if (stored) {
        try { setDetails(JSON.parse(stored)); } catch { navigate("/"); }
      } else {
        navigate("/");
      }
    }
  }, []);

  if (!details || !details._id) return null;

  const priceNum = parseFloat(String(details.price || 0).replace(/,/g, "")) || 0;
  const guestsNum = Number(form.guests) || 1;
  const total = priceNum * guestsNum;

  // ── Validate step 0 ───────────────────────────────────────────────────────
  const validateDetails = () => {
    const e = {};
    const isReal = (d) => {
      if (!d) return false;
      const dt = new Date(d);
      return !isNaN(dt.getTime());
    };
    if (!form.checkIn) e.checkIn = "Check-in date is required.";
    else if (!isReal(form.checkIn)) e.checkIn = "Invalid date.";
    if (!form.checkOut) e.checkOut = "Check-out date is required.";
    else if (!isReal(form.checkOut)) e.checkOut = "Invalid date.";
    if (isReal(form.checkIn) && isReal(form.checkOut) && new Date(form.checkIn) >= new Date(form.checkOut))
      e.checkOut = "Check-out must be after check-in.";
    if (!form.guests || Number(form.guests) < 1) e.guests = "At least 1 guest required.";
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Validate step 1 ───────────────────────────────────────────────────────
  const validatePay = () => {
    const e = {};
    if (!pay.cardName.trim()) e.cardName = "Cardholder name is required.";
    if (pay.cardNumber.replace(/\s/g, "").length < 16) e.cardNumber = "Enter a valid 16-digit card number.";
    if (!pay.expiry.match(/^\d{2}\/\d{2}$/)) e.expiry = "Use MM/YY format.";
    if (!pay.cvv.match(/^\d{3,4}$/)) e.cvv = "CVV must be 3-4 digits.";
    setPayErrors(e);
    return Object.keys(e).length === 0;
  };

  const formatCard = (v) => v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();

  // ── Submit booking ────────────────────────────────────────────────────────
  const handlePay = async () => {
    if (!validatePay()) return;
    setPaying(true);
    await new Promise((r) => setTimeout(r, 1800)); // simulate processing
    try {
      const token = localStorage.getItem("token");
      const cardLast4 = pay.cardNumber.replace(/\s/g, "").slice(-4);

      const payload = {
        tripId: details._id,
        tripTitle: details.title,
        tripLocation: details.location || details.address || "",
        tripCategory: details.category || "",
        tripImage: details.image || "",
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        guests: Number(form.guests),
        travelClass: form.travelClass,
        requests: form.requests,
        price: priceNum,
        paymentMethod: pay.method,
        cardLast4,
      };

      const res = await http.client.post("/bookings/create", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // update user context
      const updatedUser = { ...user, totalPrice: (user.totalPrice || 0) + total };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setUser(updatedUser);

      setBookingResult(res.data.data);
      setStep(2);
    } catch (err) {
      alert("Booking failed: " + (err.response?.data?.message || err.message));
    } finally {
      setPaying(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", paddingTop: "100px", paddingBottom: "60px",
      background: "linear-gradient(135deg,#EFF6FF 0%,#F0F9FF 100%)",
      fontFamily: "'Segoe UI',system-ui,sans-serif",
    }}>
      <div style={{ maxWidth: "700px", margin: "0 auto", padding: "0 16px" }}>

        {/* Title */}
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <h1 style={{ fontSize: "clamp(22px,4vw,30px)", fontWeight: "900",
            color: "#1E3A5F", margin: "0 0 6px" }}>
            {step === 2 ? "🎉 Booking Confirmed!" : "📋 Book Your Journey"}
          </h1>
          <p style={{ color: "#64748B", fontSize: "13px", margin: 0 }}>
            {step === 2
              ? "Your reservation is locked in — have a great trip!"
              : `${details.title}${details.location ? " · " + details.location : ""}`}
          </p>
        </div>

        <StepBar step={step} />

        {/* ══ STEP 0: Trip Details ══════════════════════════════════════════ */}
        {step === 0 && (
          <div style={{ background: "#fff", borderRadius: "24px", padding: "28px",
            boxShadow: "0 4px 24px rgba(0,0,0,0.07)" }}>

            {/* Trip preview */}
            <div style={{ marginBottom: "24px", borderRadius: "16px", overflow: "hidden",
              border: "1px solid #E2E8F0" }}>
              <img src={details.image} alt={details.title}
                style={{ width: "100%", height: "200px", objectFit: "cover", display: "block" }}
                onError={(e) => { e.target.style.display = "none"; }} />
              <div style={{ padding: "14px 16px", background: "#F8FAFC" }}>
                <div style={{ fontWeight: "800", fontSize: "17px", color: "#1E3A5F" }}>{details.title}</div>
                {details.location && <div style={{ fontSize: "12px", color: "#64748B", marginTop: "3px" }}>📍 {details.location}</div>}
                <div style={{ fontSize: "14px", fontWeight: "700", color: "#2563EB", marginTop: "4px" }}>
                  {priceNum.toLocaleString()} EGP / person
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              <Field label="Check-in Date" error={formErrors.checkIn}>
                <input type="date" value={form.checkIn}
                  onChange={(e) => setForm({ ...form, checkIn: e.target.value })}
                  style={inp(formErrors.checkIn)} />
              </Field>
              <Field label="Check-out Date" error={formErrors.checkOut}>
                <input type="date" value={form.checkOut}
                  onChange={(e) => setForm({ ...form, checkOut: e.target.value })}
                  style={inp(formErrors.checkOut)} />
              </Field>
              <Field label="Number of Guests" error={formErrors.guests}>
                <input type="number" min="1" value={form.guests}
                  onChange={(e) => setForm({ ...form, guests: e.target.value })}
                  style={inp(formErrors.guests)} />
              </Field>
              <Field label="Travel Class">
                <select value={form.travelClass}
                  onChange={(e) => setForm({ ...form, travelClass: e.target.value })}
                  style={{ ...inp(false), cursor: "pointer" }}>
                  {TRAVEL_CLASSES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
            </div>

            <div style={{ marginTop: "16px" }}>
              <Field label="Special Requests (optional)">
                <textarea rows={3} value={form.requests}
                  onChange={(e) => setForm({ ...form, requests: e.target.value })}
                  placeholder="Anything else we should know?"
                  style={{ ...inp(false), resize: "none" }} />
              </Field>
            </div>

            {/* Price summary */}
            <div style={{ background: "#EFF6FF", borderRadius: "12px", padding: "13px 16px",
              border: "1px solid #BFDBFE", margin: "18px 0",
              display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "13px", color: "#1E40AF" }}>
                {priceNum.toLocaleString()} EGP × {guestsNum} guest{guestsNum > 1 ? "s" : ""} · {form.travelClass}
              </span>
              <span style={{ fontWeight: "800", fontSize: "15px", color: "#1E40AF" }}>
                {total.toLocaleString()} EGP
              </span>
            </div>

            <button onClick={() => { if (validateDetails()) setStep(1); }}
              style={{
                width: "100%", padding: "13px", borderRadius: "12px", border: "none",
                background: "linear-gradient(135deg,#2563eb,#1d4ed8)", color: "#fff",
                fontSize: "15px", fontWeight: "800", cursor: "pointer",
                boxShadow: "0 6px 18px rgba(37,99,235,0.35)",
              }}>
              Continue to Payment →
            </button>
          </div>
        )}

        {/* ══ STEP 1: Mock Payment ══════════════════════════════════════════ */}
        {step === 1 && (
          <div style={{ background: "#fff", borderRadius: "24px", padding: "28px",
            boxShadow: "0 4px 24px rgba(0,0,0,0.07)" }}>

            {/* Mock badge */}
            <div style={{ background: "#FEF9C3", border: "1px solid #FDE047",
              borderRadius: "12px", padding: "10px 16px", marginBottom: "20px",
              display: "flex", gap: "8px", alignItems: "center" }}>
              <span style={{ fontSize: "16px" }}>🔒</span>
              <span style={{ fontSize: "12px", color: "#713F12", fontWeight: "600" }}>
                Mock Payment — This is a demo. No real charge will be made.
              </span>
            </div>

            {/* Method */}
            <Field label="Payment Method">
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {["Credit Card", "Debit Card", "Visa"].map((m) => (
                  <button key={m} onClick={() => setPay({ ...pay, method: m })}
                    style={{
                      padding: "8px 16px", borderRadius: "10px", border: "1.5px solid",
                      borderColor: pay.method === m ? "#2563EB" : "#E2E8F0",
                      background: pay.method === m ? "#EFF6FF" : "#FAFAFA",
                      color: pay.method === m ? "#1E40AF" : "#64748B",
                      fontSize: "12px", fontWeight: "700", cursor: "pointer",
                    }}>{m}</button>
                ))}
              </div>
            </Field>

            <div style={{ display: "grid", gap: "14px", marginTop: "16px" }}>
              <Field label="Cardholder Name" error={payErrors.cardName}>
                <input placeholder="Ahmed Mohamed" value={pay.cardName}
                  onChange={(e) => setPay({ ...pay, cardName: e.target.value })}
                  style={inp(payErrors.cardName)} />
              </Field>
              <Field label="Card Number" error={payErrors.cardNumber}>
                <input placeholder="4242 4242 4242 4242" value={pay.cardNumber}
                  onChange={(e) => setPay({ ...pay, cardNumber: formatCard(e.target.value) })}
                  style={inp(payErrors.cardNumber)} />
              </Field>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                <Field label="Expiry (MM/YY)" error={payErrors.expiry}>
                  <input placeholder="12/27" maxLength={5} value={pay.expiry}
                    onChange={(e) => {
                      let v = e.target.value.replace(/\D/g, "");
                      if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2, 4);
                      setPay({ ...pay, expiry: v });
                    }}
                    style={inp(payErrors.expiry)} />
                </Field>
                <Field label="CVV" error={payErrors.cvv}>
                  <input placeholder="123" maxLength={4} value={pay.cvv}
                    onChange={(e) => setPay({ ...pay, cvv: e.target.value.replace(/\D/g, "") })}
                    style={inp(payErrors.cvv)} />
                </Field>
              </div>
            </div>

            {/* Order summary */}
            <div style={{ background: "#F8FAFC", borderRadius: "14px", padding: "14px 18px",
              border: "1px solid #E2E8F0", margin: "20px 0" }}>
              <div style={{ fontWeight: "800", fontSize: "13px", color: "#0F172A", marginBottom: "8px" }}>
                Order Summary
              </div>
              <div style={{ display: "flex", justifyContent: "space-between",
                fontSize: "12px", color: "#64748B" }}>
                <span>{details.title} · {guestsNum} guest{guestsNum > 1 ? "s" : ""} · {form.travelClass}</span>
                <span>{total.toLocaleString()} EGP</span>
              </div>
              <div style={{ borderTop: "1px solid #E2E8F0", marginTop: "8px", paddingTop: "8px",
                display: "flex", justifyContent: "space-between",
                fontWeight: "800", fontSize: "14px", color: "#0F172A" }}>
                <span>Total</span>
                <span style={{ color: "#2563EB" }}>{total.toLocaleString()} EGP</span>
              </div>
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => setStep(0)} style={{
                flex: "0 0 auto", padding: "13px 20px", borderRadius: "12px",
                border: "1.5px solid #E2E8F0", background: "#fff", color: "#64748B",
                fontSize: "13px", fontWeight: "700", cursor: "pointer",
              }}>← Back</button>
              <button onClick={handlePay} disabled={paying} style={{
                flex: 1, padding: "13px", borderRadius: "12px", border: "none",
                background: paying ? "#9CA3AF" : "linear-gradient(135deg,#10B981,#059669)",
                color: "#fff", fontSize: "14px", fontWeight: "800",
                cursor: paying ? "not-allowed" : "pointer",
                boxShadow: paying ? "none" : "0 6px 18px rgba(16,185,129,0.35)",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
              }}>
                {paying ? (
                  <>
                    <span style={{ width: "16px", height: "16px",
                      border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff",
                      borderRadius: "50%", display: "inline-block",
                      animation: "spin 1s linear infinite" }} />
                    Processing Payment...
                  </>
                ) : `Pay ${total.toLocaleString()} EGP 🔒`}
              </button>
            </div>
          </div>
        )}

        {/* ══ STEP 2: Confirmation ══════════════════════════════════════════ */}
        {step === 2 && bookingResult && (
          <div style={{ background: "#fff", borderRadius: "24px", padding: "36px 28px",
            boxShadow: "0 4px 24px rgba(0,0,0,0.07)", textAlign: "center" }}>
            <div style={{ fontSize: "64px", marginBottom: "12px" }}>✅</div>
            <h2 style={{ margin: "0 0 8px", fontWeight: "900", color: "#065F46", fontSize: "22px" }}>
              Booking Confirmed!
            </h2>
            <p style={{ color: "#64748B", fontSize: "13px", marginBottom: "24px" }}>
              Your booking has been submitted and is pending confirmation by the admin.
            </p>

            <div style={{ background: "#F0FDF4", borderRadius: "16px", padding: "20px",
              border: "1px solid #BBF7D0", textAlign: "left", marginBottom: "24px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                {[
                  ["Booking ID", "#" + bookingResult._id?.slice(-8).toUpperCase()],
                  ["Trip", bookingResult.tripTitle],
                  ["Check-in", bookingResult.checkIn],
                  ["Check-out", bookingResult.checkOut],
                  ["Guests", bookingResult.guests],
                  ["Class", bookingResult.travelClass],
                  ["Total Paid", `${bookingResult.totalAmount?.toLocaleString()} EGP`],
                  ["Status", bookingResult.status],
                ].map(([k, v]) => (
                  <div key={k}>
                    <div style={{ fontSize: "11px", fontWeight: "700", color: "#6B7280", letterSpacing: ".5px" }}>{k}</div>
                    <div style={{ fontSize: "13px", fontWeight: "700", color: "#0F172A", marginTop: "2px" }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
              <button onClick={() => navigate("/")}
                style={{ padding: "12px 24px", borderRadius: "13px",
                  border: "1.5px solid #E2E8F0", background: "#fff",
                  color: "#374151", fontSize: "13px", fontWeight: "700", cursor: "pointer" }}>
                🏠 Home
              </button>
              <button onClick={() => navigate("/MyBookings")}
                style={{ padding: "12px 24px", borderRadius: "13px", border: "none",
                  background: "linear-gradient(135deg,#2563eb,#1d4ed8)", color: "#fff",
                  fontSize: "13px", fontWeight: "700", cursor: "pointer",
                  boxShadow: "0 4px 14px rgba(37,99,235,0.3)" }}>
                📋 My Bookings
              </button>
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  );
};

export default Booking;
