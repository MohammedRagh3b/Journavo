const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "Users", required: true },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },

    // Trip/destination info (from static or DB)
    tripId: { type: String }, // DB id or static id like "s1"
    tripTitle: { type: String, required: true },
    tripLocation: { type: String },
    tripCategory: { type: String },
    tripImage: { type: String },

    // Booking details
    checkIn: { type: String, required: true },
    checkOut: { type: String, required: true },
    guests: { type: Number, required: true },
    travelClass: { type: String, default: "Economy" },
    requests: { type: String, default: "" },

    // Payment (mock)
    price: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    paymentMethod: { type: String, default: "Credit Card" },
    cardLast4: { type: String, default: "4242" },
    paymentStatus: {
      type: String,
      enum: ["Paid", "Refunded", "Pending"],
      default: "Paid",
    },

    // Booking status
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Cancelled", "Refunded"],
      default: "Pending",
    },
  },
  { timestamps: true, versionKey: false }
);

const BookingModel = mongoose.model("Bookings", bookingSchema);
module.exports = BookingModel;
