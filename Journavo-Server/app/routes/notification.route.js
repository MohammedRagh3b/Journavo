const route = require("express").Router();
const auth  = require("../../middelware/auth");
const Notification = require("../models/notification.model");

// GET /notifications — get my notifications (newest first)
route.get("/", auth("user"), async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    const unreadCount = await Notification.countDocuments({ userId: req.user._id, read: false });
    res.status(200).send({ API: true, data: notifications, unreadCount });
  } catch (e) {
    res.status(500).send({ API: false, message: e.message });
  }
});

// PATCH /notifications/:id/read — mark one as read
route.patch("/:id/read", auth("user"), async (req, res) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { read: true }
    );
    res.status(200).send({ API: true });
  } catch (e) {
    res.status(500).send({ API: false, message: e.message });
  }
});

// PATCH /notifications/read-all — mark all as read
route.patch("/read-all/all", auth("user"), async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.user._id, read: false }, { read: true });
    res.status(200).send({ API: true });
  } catch (e) {
    res.status(500).send({ API: false, message: e.message });
  }
});

module.exports = route;
