const route = require("express").Router();
const auth = require("../../middelware/auth");
const {
  createBooking,
  getMyBookings,
  getAllBookings,
  updateBookingStatus,
  refundBooking,
  getBookingStats,
} = require("../controllers/booking.controller");

// ── USER routes ───────────────────────────────────────────────────────────────
// Create a new booking (mock payment)
route.post("/create", auth("user"), createBooking);
// Get logged-in user's bookings
route.get("/mine", auth("user"), getMyBookings);

// ── ADMIN routes ──────────────────────────────────────────────────────────────
// Get all bookings (with optional ?search= query)
route.get("/admin/all", auth("admin"), getAllBookings);
// Update booking status (Pending → Confirmed, etc.)
route.patch("/admin/:id/status", auth("admin"), updateBookingStatus);
// Refund a booking
route.patch("/admin/:id/refund", auth("admin"), refundBooking);
// Get booking statistics
route.get("/admin/stats", auth("admin"), getBookingStats);

module.exports = route;
