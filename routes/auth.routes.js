import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import User from "../models/user.model.js";

dotenv.config({ path: "../.env" });

const router = express.Router();

// ✅ Register new user
router.post("/register", async (req, res) => {
  try {
    const { mobile, email, password } = req.body;

    if (!mobile || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user
    const user = new User({ mobile, email, password: hashedPassword });
    await user.save();

    res.status(201).json({ message: "User registered successfully", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Login user
router.post("/login", async (req, res) => {
  try {
    const { mobile, password } = req.body;

    // 🔹 Validate input
    if (!mobile || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 🔹 Find user by mobile number
    const user = await User.findOne({ mobile });
    if (!user) {
      return res.status(400).json({ message: "Invalid mobile or password" });
    }

    // 🔹 Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid mobile or password" });
    }

    // 🔹 Generate JWT token (store id + mobile for reference)
    const token = jwt.sign(
      { id: user._id, mobile: user.mobile },
      process.env.JWT_SECRET,
      { expiresIn: "1d" } // set token to expire in 1 day
    );

    // 🔹 Respond with token and user info (excluding password)
    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        mobile: user.mobile,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});


// ✅ Protected route (for testing token)
router.get("/profile", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");
    res.json({ message: "Profile fetched successfully", user });
  } catch (err) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
});

export default router;
