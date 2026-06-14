const userModel = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const dataModel = require("../models/data.model");
const adminModel = require("../models/admin.model");

class User {
  // ================= REGISTER =================
  static registerUser = async (req, res) => {
    const { name, email, password, phone, rePassword } = req.body;

    try {
      if (password !== rePassword) {
        return res.status(400).json({ message: "Passwords do not match" });
      }

      const existingUser = await userModel.findOne({ email });
      if (existingUser)
        return res.status(400).json({ message: "User already exists" });

      const newUser = new userModel({
        name,
        email,
        password,
        phone,
        wishlist: [],
        cart: [],
      });

      await newUser.save();
      res.status(201).send({ message: "User registered successfully", userId: newUser });
    } catch (error) {
      console.log("🔥 REGISTER ERROR:", error);
      res.status(500).json({ message: "Registration failed", error: error.message });
    }
  };

  // ================= CHECK CLIENT TYPE (for role-based redirect) =================
  static getClient = async (req, res) => {
    try {
      const { email, password } = req.body;

      let client = await userModel.findOne({ email });
      if (!client) client = await adminModel.findOne({ email });

      if (!client) {
        return res.status(404).send({ API: false, message: "User not found" });
      }

      // Use bcrypt.compare for both users and admins (both models hash passwords)
      const isMatch = await bcrypt.compare(password, client.password);
      if (!isMatch)
        return res.status(400).send({ API: false, message: "Invalid password" });

      res.status(200).send({ API: true, data: client.role });
    } catch (e) {
      res.status(500).send({ API: false, message: e.message });
    }
  };

  // ================= LOGIN USER =================
  static loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
      const user = await userModel.findOne({ email });
      if (!user) return res.status(400).send({ message: "Invalid email" });

      // Use bcrypt.compare (passwords are hashed in DB)
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch)
        return res.status(400).send({ message: "Invalid password" });

      // const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET || "key", {
      //   expiresIn: "7d",
      // });
      const token = jwt.sign(
  { _id: user._id },
  process.env.JWT_SECRET || "key",
  { expiresIn: "365d" }  // ✅ سنة كاملة
);

      user.tokens.push({ token });
      await user.save();

      res.status(200).send({ API: true, data: user, token });
    } catch (err) {
      res.status(500).send({ API: false, message: "Server error", error: err.message });
    }
  };

  // ================= LOGOUT =================
  static logoutUser = async (req, res) => {
    try {
      req.user.tokens = req.user.tokens.filter((t) => t.token !== req.token);
      await req.user.save();
      res.status(200).send({ API: true, message: "Logged out from this device successfully" });
    } catch (e) {
      res.status(500).send({ API: false, message: "Logout failed", error: e.message });
    }
  };

  // ================= ADD TO WISHLIST =================
  static addWishList = async (req, res) => {
    try {
      const userId = req.user._id;
      const user = await userModel.findById(userId);
      if (!user)
        return res.status(404).send({ API: false, message: "User not found" });

      const product = await dataModel.findById(req.params.id);
      if (!product)
        return res.status(404).send({ API: false, message: "Product not found" });

      const exists = user.wishlist.find(
        (item) => item._id.toString() === product._id.toString()
      );
      if (exists) {
        return res.status(400).send({ API: false, message: "Product already in wishlist" });
      }

      user.wishlist.push(product);
      await user.save();

      res.status(200).send({ API: true, message: "Product added to wishlist", data: user });
    } catch (e) {
      console.error(e);
      res.status(500).send({ API: false, message: "Failed to add to wishlist" });
    }
  };

  // ================= REMOVE FROM WISHLIST =================
  static removeItemFromWishList = async (req, res) => {
    try {
      const userId = req.user._id;
      const productId = req.params.id;

      if (!productId) {
        return res.status(400).send({ API: false, message: "Product ID is required" });
      }

      const user = await userModel.findById(userId);
      if (!user) {
        return res.status(404).send({ API: false, message: "User not found" });
      }

      user.wishlist = user.wishlist.filter(
        (item) => item._id.toString() !== productId
      );

      await user.save();

      res.status(200).send({ API: true, message: "Item removed from wishlist successfully", data: user });
    } catch (e) {
      res.status(500).send({ API: false, message: "Failed to remove item!", error: e.message });
    }
  };

  // ================= REMOVE FROM CART =================
  static removeItemFromCart = async (req, res) => {
    try {
      const user = req.user;
      const productId = req.params.id;

      if (!productId) {
        return res.status(400).send({ API: false, message: "Product ID is required" });
      }

      user.cart = user.cart.filter((item) => item._id.toString() !== productId);
      await user.save();

      res.status(200).send({ API: true, message: "Item removed from cart successfully", data: user });
    } catch (e) {
      res.status(500).send({ API: false, message: "Failed to remove item!", error: e.message });
    }
  };

  // ================= BOOKING =================
  static booking = async (req, res) => {
    try {
      const user = req.user;
      const tripData = req.body;

      const dataId = await dataModel.findById(req.params.id);
      if (!dataId) {
        return res.status(404).send({ API: false, message: "Trip not found" });
      }

      dataId.details.push(tripData);
      user.totalPrice = (user.totalPrice || 0) + (Number(dataId.price) || 0);
      await dataId.save();

      const wishlistIndex = user.wishlist.findIndex(
        (item) => item._id.toString() === dataId._id.toString()
      );
      if (wishlistIndex !== -1) {
        user.wishlist.splice(wishlistIndex, 1);
      }

      user.cart.push(dataId);
      await user.save();

      dataId.details = [];
      await dataId.save();

      res.status(200).send({ API: true, data: user });
    } catch (e) {
      console.error(e);
      res.status(500).send({ API: false, message: "Failed to add a trip!" });
    }
  };
}

module.exports = User;
