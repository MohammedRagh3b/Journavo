const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    userId:  { type: mongoose.Schema.Types.ObjectId, ref: "Users", required: true },
    title:   { type: String, required: true },
    message: { type: String, required: true },
    type:    { type: String, enum: ["booking", "refund", "info"], default: "booking" },
    read:    { type: Boolean, default: false },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Bookings", default: null },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model("Notifications", notificationSchema);
