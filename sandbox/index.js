const express = require("express");
const cors = require("cors");
const path = require("path");
const multer = require("multer");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const AdminRouter = require("./routes/AdminRouter");
const requireLogin = require("./middleware/auth");
const User = require("./db/userModel");
const Photo = require("./db/photoModel");

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());
app.use("/images", express.static(path.join(__dirname, "images")));

dbConnect();

// Upload ảnh
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "images");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// POST /photos/new — không đưa vào PhotoRouter vì cần multer
app.post(
  "/photos/new",
  requireLogin,
  upload.single("photo"),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "Không có file được upload" });
    }
    try {
      const newPhoto = new Photo({
        file_name: req.file.filename,
        date_time: new Date(),
        user_id: req.userId,
        comments: [],
      });
      await newPhoto.save();
      return res.status(200).json(newPhoto);
    } catch (err) {
      return res.status(500).json({ message: "Lỗi server" });
    }
  }
);

// POST /user — đăng ký (không cần login)
app.post("/user", async (req, res) => {
  try {
    const {
      login_name,
      password,
      first_name,
      last_name,
      location,
      description,
      occupation,
    } = req.body;

    if (!login_name || !password || !first_name || !last_name) {
      return res
        .status(400)
        .json({ message: "Vui lòng điền đủ thông tin bắt buộc" });
    }
    const existing = await User.findOne({ login_name });
    if (existing) {
      return res.status(400).json({ message: "Tên đăng nhập đã tồn tại" });
    }
    const newUser = new User({
      login_name,
      password,
      first_name,
      last_name,
      location,
      description,
      occupation,
    });
    await newUser.save();
    return res.status(200).json({ login_name: newUser.login_name });
  } catch (err) {
    return res.status(500).json({ message: "Lỗi server" });
  }
});

// Routes chính
app.use("/admin", AdminRouter);
app.use("/user", requireLogin, UserRouter);
app.use("/", requireLogin, PhotoRouter);

app.listen(8081, () => {
  console.log("server listening on port 8081");
});
