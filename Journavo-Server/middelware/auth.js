const jwt = require("jsonwebtoken");
const userModel = require("../app/models/user.model");
const adminModel = require("../app/models/admin.model");

const auth = (role) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.header("Authorization");
      if (!authHeader) {
        return res.status(401).send({ apiStatus: false, message: "No token provided" });
      }

      // Support both "Bearer <token>" and raw "<token>"
      const token = authHeader.startsWith("Bearer ")
        ? authHeader.slice(7)
        : authHeader;

      const decode = jwt.verify(token, process.env.JWT_SECRET || "key");

      if (role === "admin") {
        const admin = await adminModel.findOne({ _id: decode._id, "tokens.token": token });
        if (!admin) {
          return res.status(401).send({ apiStatus: false, message: "Admin not authenticated" });
        }
        req.admin = admin;
      } else {
        const user = await userModel.findOne({ _id: decode._id, "tokens.token": token });
        if (!user) {
          return res.status(401).send({ apiStatus: false, message: "User not authenticated" });
        }
        req.user = user;
      }

      req.token = token;
      next();
    } catch (e) {
      res.status(401).send({ apiStatus: false, message: "Invalid or expired token", error: e.message });
    }
  };
};

module.exports = auth;
