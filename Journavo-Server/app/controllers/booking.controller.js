const BookingModel    = require("../models/booking.model");
const userModel       = require("../models/user.model");
const Notification    = require("../models/notification.model");
const { notifyUser }  = require("../socket/socketManager");

// ── helpers ───────────────────────────────────────────────────────────────────
const STATUS_EMOJI = {
  Confirmed: "✅",
  Cancelled:  "❌",
  Refunded:   "💜",
  Pending:    "⏳",
};

async function createNotification(userId, title, message, type, bookingId) {
  try {
    const n = await Notification.create({ userId, title, message, type, bookingId });
    // Push real-time to client if online
    notifyUser(userId, "new_notification", {
      _id: n._id, title, message, type, bookingId,
      createdAt: n.createdAt, read: false,
    });
  } catch (e) {
    console.error("Notification error:", e.message);
  }
}

class BookingController {

  // ── USER: Create booking ──────────────────────────────────────────────────
  static createBooking = async (req, res) => {
    try {
      const user = req.user;
      const {
        tripId, tripTitle, tripLocation, tripCategory, tripImage,
        checkIn, checkOut, guests, travelClass, requests,
        price, paymentMethod, cardLast4,
      } = req.body;

      if (!tripTitle || !checkIn || !checkOut || !guests || !price)
        return res.status(400).send({ API: false, message: "Missing required fields" });

      const guestsNum   = Number(guests);
      const priceNum    = Number(price);
      const totalAmount = priceNum * guestsNum;

      const booking = await BookingModel.create({
        userId: user._id, userName: user.name, userEmail: user.email,
        tripId: tripId || null, tripTitle, tripLocation: tripLocation || "",
        tripCategory: tripCategory || "", tripImage: tripImage || "",
        checkIn, checkOut, guests: guestsNum, travelClass: travelClass || "Economy",
        requests: requests || "", price: priceNum, totalAmount,
        paymentMethod: paymentMethod || "Credit Card",
        cardLast4: cardLast4 || "4242",
        paymentStatus: "Paid", status: "Pending",
      });

      // Update user cart + totalPrice (backward compat)
      user.totalPrice = (user.totalPrice || 0) + totalAmount;
      user.cart.push({ _id: booking._id, name: tripTitle, category: tripCategory, price: priceNum });
      await user.save();

      // Notify user: booking received
      await createNotification(
        user._id,
        "📋 Booking Received",
        `Your booking for "${tripTitle}" has been received and is Pending review.`,
        "booking",
        booking._id
      );

      res.status(201).send({ API: true, message: "Booking created successfully", data: booking });
    } catch (e) {
      console.error("Booking error:", e);
      res.status(500).send({ API: false, message: "Failed to create booking", error: e.message });
    }
  };

  // ── USER: Get my bookings ─────────────────────────────────────────────────
  static getMyBookings = async (req, res) => {
    try {
      const bookings = await BookingModel.find({ userId: req.user._id }).sort({ createdAt: -1 });
      res.status(200).send({ API: true, data: bookings });
    } catch (e) {
      res.status(500).send({ API: false, message: e.message });
    }
  };

  // ── ADMIN: Get all bookings ───────────────────────────────────────────────
  static getAllBookings = async (req, res) => {
    try {
      const { search } = req.query;
      let query = {};
      if (search) {
        const regex = new RegExp(search, "i");
        query = { $or: [
          { userName: regex }, { userEmail: regex },
          { tripTitle: regex }, { tripLocation: regex }, { tripCategory: regex },
        ]};
      }
      const bookings = await BookingModel.find(query).sort({ createdAt: -1 });
      res.status(200).send({ API: true, data: bookings, total: bookings.length });
    } catch (e) {
      res.status(500).send({ API: false, message: e.message });
    }
  };

  // ── ADMIN: Update booking status + notify user ────────────────────────────
  static updateBookingStatus = async (req, res) => {
    try {
      const { id }     = req.params;
      const { status } = req.body;

      const validStatuses = ["Pending", "Confirmed", "Cancelled", "Refunded"];
      if (!validStatuses.includes(status))
        return res.status(400).send({ API: false, message: "Invalid status" });

      const booking = await BookingModel.findById(id);
      if (!booking) return res.status(404).send({ API: false, message: "Booking not found" });

      const oldStatus  = booking.status;
      booking.status   = status;
      if (status === "Refunded") booking.paymentStatus = "Refunded";
      await booking.save();

      // ── Send notification to user ─────────────────────────────────────────
      if (oldStatus !== status) {
        const emoji   = STATUS_EMOJI[status] || "📋";
        const msgs    = {
          Confirmed: `Great news! Your booking for "${booking.tripTitle}" has been Confirmed. Get ready for your trip!`,
          Cancelled: `Your booking for "${booking.tripTitle}" has been Cancelled. Contact support for assistance.`,
          Refunded:  `Your booking for "${booking.tripTitle}" has been Refunded. The amount will be processed shortly.`,
          Pending:   `Your booking for "${booking.tripTitle}" has been set back to Pending review.`,
        };
        await createNotification(
          booking.userId,
          `${emoji} Booking ${status}`,
          msgs[status] || `Your booking status changed to ${status}.`,
          status === "Refunded" ? "refund" : "booking",
          booking._id
        );
      }

      res.status(200).send({ API: true, message: `Status updated to ${status}`, data: booking });
    } catch (e) {
      res.status(500).send({ API: false, message: e.message });
    }
  };

  // ── ADMIN: Refund booking + notify user ───────────────────────────────────
  static refundBooking = async (req, res) => {
    try {
      const { id }  = req.params;
      const booking = await BookingModel.findById(id);
      if (!booking) return res.status(404).send({ API: false, message: "Booking not found" });
      if (booking.paymentStatus === "Refunded")
        return res.status(400).send({ API: false, message: "Already refunded" });

      booking.paymentStatus = "Refunded";
      booking.status        = "Refunded";
      await booking.save();

      // Subtract from user totalPrice
      const user = await userModel.findById(booking.userId);
      if (user) {
        user.totalPrice = Math.max(0, (user.totalPrice || 0) - booking.totalAmount);
        await user.save();
      }

      // Notify user
      await createNotification(
        booking.userId,
        "💜 Booking Refunded",
        `Your booking for "${booking.tripTitle}" has been refunded. Amount: ${booking.totalAmount?.toLocaleString()} EGP.`,
        "refund",
        booking._id
      );

      res.status(200).send({ API: true, message: "Booking refunded successfully", data: booking });
    } catch (e) {
      res.status(500).send({ API: false, message: e.message });
    }
  };

  // ── ADMIN: Stats ──────────────────────────────────────────────────────────
  static getBookingStats = async (req, res) => {
    try {
      const [total, confirmed, pending, refunded, cancelled] = await Promise.all([
        BookingModel.countDocuments(),
        BookingModel.countDocuments({ status: "Confirmed" }),
        BookingModel.countDocuments({ status: "Pending" }),
        BookingModel.countDocuments({ status: "Refunded" }),
        BookingModel.countDocuments({ status: "Cancelled" }),
      ]);
      const agg = await BookingModel.aggregate([
        { $match: { paymentStatus: "Paid" } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]);
      res.status(200).send({
        API: true,
        data: { total, confirmed, pending, refunded, cancelled, totalRevenue: agg[0]?.total || 0 },
      });
    } catch (e) {
      res.status(500).send({ API: false, message: e.message });
    }
  };
}

module.exports = BookingController;
