const express = require("express");

const User = require("../models/User");
const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

// GET ALL USERS (ADMIN ONLY)
router.get("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const users = await User.find()
      .select("name email role")
      .sort({ createdAt: -1 });

    const formattedUsers = users.map((user) => ({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }));

    res.json({
      success: true,
      users: formattedUsers
    });

  } catch (error) {
    console.error("Fetch Users Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch users"
    });
  }
});

module.exports = router;