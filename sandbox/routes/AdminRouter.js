const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../db/userModel");
const router = express.Router();
const SECRET = "mySecretKey123";
const bcrypt = require("bcryptjs");
const requireLogin = require("../middleware/auth");
// POST /admin/login
router.post("/login", async (req, res) => {
  try {
    const { login_name, password } = req.body;
    if (!login_name) {
      return res.status(400).json({ message: "Thiếu login_name" });
    }

    const user = await User.findOne({ login_name });
    if (!user) {
      return res.status(400).json({ message: "Tài khoản không tồn tại" });
    }
    if (user.password && user.password !== password) {
      // ← so sánh thẳng
      return res.status(400).json({ message: "Sai mật khẩu" });
    }

    const token = jwt.sign({ userId: user._id }, SECRET, { expiresIn: "7d" });

    return res.status(200).json({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
      token,
    });
  } catch (err) {
    return res.status(500).json({ message: "Lỗi server" });
  }
});

// POST /admin/logout
router.post("/logout", requireLogin, (req, res) => {
  // ← thêm requireLogin
  return res.status(200).json({ message: "Đăng xuất thành công" });
});

module.exports = router;
