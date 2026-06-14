const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
  },
  { timestamps: true, versionKey: false }
);

const FeedbackModel = mongoose.model("Feedbacks", feedbackSchema);
module.exports = FeedbackModel;
