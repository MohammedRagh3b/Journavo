require("dotenv").config(); // لازم السطر ده يكون فوق خالص
require("../app/db/connection");
const express = require("express"),
  cors = require("cors");

const app = express();
app.use(express.urlencoded({ extended: true }));
// app.use(express.json());
// app.use(
//   cors({
//     origin: "*",
//   })
// );
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());

//Main Routes
const dataRoute = require("../app/routes/data.route");
const userRoute = require("../app/routes/user.route");
const adminRoute = require("../app/routes/admin.route");
const chatbotRoute = require("../app/routes/chatbot.route");
const recommendRoute = require("../app/routes/recommend.route");
const bookingRoute = require("../app/routes/booking.route");

app.use("/data", dataRoute);
app.use("/user", userRoute);
app.use("/admin", adminRoute);
app.use("/chatbot", chatbotRoute);
app.use("/recommend", recommendRoute);
app.use("/bookings", bookingRoute);

const notificationRoute = require("../app/routes/notification.route");
app.use("/notifications", notificationRoute);

module.exports = app;
