const express = require("express");

const User = require("../models/User");

const router = express.Router();

function normalizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email
  };
}

router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      return res.status(400).json({ success: false, message: "All signup fields are required." });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters." });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: "Passwords do not match." });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "An account with that email already exists." });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password
    });

    req.session.user = normalizeUser(user);
    return res.json({ success: true, message: "Signup successful.", user: req.session.user });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to create account right now." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    req.session.user = normalizeUser(user);
    return res.json({ success: true, message: "Login successful.", user: req.session.user });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to log in right now." });
  }
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("northstar.sid");
    return res.json({ success: true, message: "You have been logged out." });
  });
});

module.exports = router;
