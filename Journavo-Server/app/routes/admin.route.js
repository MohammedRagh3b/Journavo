const route = require("express").Router(),
  auth = require("../../middelware/auth"),
  {
    registerAdmin,
    loginAdmin,
    logoutAdmin,
    getAllUsers,
    removeAdminOrUsers,
    deleteUser,
    getStats,
    submitFeedback,
    getFeedbacks,
  } = require("../controllers/admin.controller");

// Register new admin
route.post("/new", registerAdmin);
// Login
route.post("/login", loginAdmin);
// Logout
route.post("/logout", auth("admin"), logoutAdmin);
// Get all users
route.get("/all", auth("admin"), getAllUsers);
// Delete a single user by ID
route.delete("/user/:id", auth("admin"), deleteUser);
// Clear all admins or users
route.post("/clearAll/:type", auth("admin"), removeAdminOrUsers);
// Dashboard stats
route.get("/stats", auth("admin"), getStats);

// ─── Feedback ────────────────────────────────────────────────────────────────
// Submit feedback (public - any visitor can send)
route.post("/feedback", submitFeedback);
// Get all feedbacks (admin only)
route.get("/feedbacks", auth("admin"), getFeedbacks);

module.exports = route;
