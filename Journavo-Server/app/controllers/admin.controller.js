const adminModel = require("../models/admin.model");
const userModel = require("../models/user.model");
const dataModel = require("../models/data.model");
const feedbackModel = require("../models/feedback.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

class Admin {
  static registerAdmin = async (req, res) => {
    const { name, email, password } = req.body;
    try {
      const existingAdmin = await adminModel.findOne({ email });
      if (existingAdmin)
        return res.status(400).json({ message: "Admin already exists" });

      const newAdmin = new adminModel({ name, email, password });
      await newAdmin.save();
      res.status(201).send({ message: "Admin registered successfully", data: newAdmin });
    } catch (error) {
      res.status(500).send({ message: "Registration failed", error: error.message });
    }
  };

  static loginAdmin = async (req, res) => {
    const { email, password } = req.body;
    try {
      const admin = await adminModel.findOne({ email });
      if (!admin) return res.status(400).send({ message: "Invalid email" });

      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch) return res.status(400).send({ message: "Invalid password" });

      // const token = jwt.sign({ _id: admin._id }, "key", { expiresIn: "7d" });
      const token = jwt.sign(
  { _id: admin._id },
  process.env.JWT_SECRET || "key",
  { expiresIn: "365d" }  // ✅ سنة كاملة
);
      admin.tokens.push({ token });
      await admin.save();

      const adminData = { _id: admin._id, name: admin.name, email: admin.email, role: admin.role || "admin" };
      res.status(200).send({ API: true, data: adminData, token });
    } catch (err) {
      res.status(500).send({ API: false, message: "Server error", error: err.message });
    }
  };

  static logoutAdmin = async (req, res) => {
    try {
      req.admin.tokens = req.admin.tokens.filter((t) => t.token !== req.token);
      await req.admin.save();
      res.status(200).send({ API: true, message: "Logged out successfully" });
    } catch (e) {
      res.status(500).send({ API: false, error: e.message });
    }
  };

  static getAllUsers = async (req, res) => {
    try {
      const users = await userModel.find().select("-password -tokens");
      res.status(200).send({ API: true, data: users });
    } catch (e) {
      res.status(404).send({ API: false, message: "No data found!" });
    }
  };

  static deleteUser = async (req, res) => {
    try {
      const { id } = req.params;
      await userModel.findByIdAndDelete(id);
      res.status(200).send({ API: true, message: "User deleted successfully" });
    } catch (e) {
      res.status(500).send({ API: false, message: "Failed to delete user", error: e.message });
    }
  };

  static removeAdminOrUsers = async (req, res) => {
    try {
      const type = req.params.type;
      if (type === "users") {
        await userModel.deleteMany({});
      } else {
        await adminModel.deleteMany({});
      }
      res.status(200).send({ API: true, message: "Cleared successfully" });
    } catch (e) {
      res.status(500).send({ API: false, message: "Failed to clear" });
    }
  };

  // static getStats = async (req, res) => {
  //   try {
  //     const [totalUsers, totalData] = await Promise.all([
  //       userModel.countDocuments(),
  //       dataModel.find().lean(),
  //     ]);
  //     const hotels = totalData.filter((d) => d.category === "Hotels").length;
  //     const trips = totalData.filter((d) => d.category === "Trips").length;
  //     const transportation = totalData.filter((d) => d.category === "Transportation").length;
  //     const users = await userModel.find().select("cart totalPrice").lean();
  //     const totalBookings = users.reduce((s, u) => s + (u.cart?.length || 0), 0);
  //     const totalRevenue = users.reduce((s, u) => s + (u.totalPrice || 0), 0);

  //     res.status(200).send({
  //       API: true,
  //       data: { totalUsers, hotels, trips, transportation, totalBookings, totalRevenue },
  //     });
  //   } catch (e) {
  //     res.status(500).send({ API: false, message: e.message });
  //   }
  // };

  static getStats = async (req, res) => {
    try {
      const BookingModel = require("../models/booking.model");

      const [totalUsers, totalData] = await Promise.all([
        userModel.countDocuments(),
        dataModel.find().lean(),
      ]);

      const hotels         = totalData.filter((d) => d.category === "Hotels").length;
      const trips          = totalData.filter((d) => d.category === "Trips").length;
      const transportation = totalData.filter((d) => d.category === "Transportation").length;

      // const [newBookingsCount, users] = await Promise.all([
      //   BookingModel.countDocuments(),
      //   userModel.find().select("cart").lean(),
      // ]);
      // const cartBookings  = users.reduce((s, u) => s + (u.cart?.length || 0), 0);
      // const totalBookings = newBookingsCount + cartBookings;
      const totalBookings = await BookingModel.countDocuments();
      
      const revenueAgg = await BookingModel.aggregate([
        { $match: { status: "Confirmed", paymentStatus: "Paid" } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]);
      const totalRevenue = revenueAgg[0]?.total || 0;

      res.status(200).send({
        API: true,
        data: { totalUsers, hotels, trips, transportation, totalBookings, totalRevenue },
      });
    } catch (e) {
      res.status(500).send({ API: false, message: e.message });
    }
  };
  // ─── Feedback ───────────────────────────────────────────────────────────────

  static submitFeedback = async (req, res) => {
    const { name, email, message } = req.body;
    try {
      if (!name || !email || !message) {
        return res.status(400).send({ API: false, message: "All fields are required." });
      }
      const fb = new feedbackModel({ name, email, message });
      await fb.save();
      res.status(201).send({ API: true, message: "Feedback submitted successfully." });
    } catch (e) {
      res.status(500).send({ API: false, message: e.message });
    }
  };

  static getFeedbacks = async (req, res) => {
    try {
      const feedbacks = await feedbackModel.find().sort({ createdAt: -1 });
      res.status(200).send({ API: true, data: feedbacks });
    } catch (e) {
      res.status(500).send({ API: false, message: e.message });
    }
  };
}

module.exports = Admin;
