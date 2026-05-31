const express = require("express");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");

const router = express.Router();

// GET /photosOfUser/:id
router.get("/photosOfUser/:id", async (req, res) => {
  try {
    const userId = req.params.id;

    const userExists = await User.findById(userId);
    if (!userExists) {
      return res.status(404).json({ error: "User not found" });
    }

    const photos = await Photo.find({ user_id: userId }).sort({
      date_time: -1,
    });

    const result = await Promise.all(
      photos.map(async (photo) => {
        const comments = await Promise.all(
          (photo.comments || []).map(async (c) => {
            const user = await User.findById(
              c.user_id,
              "_id first_name last_name"
            );
            return {
              _id: c._id,
              comment: c.comment,
              date_time: c.date_time,
              user: user || { _id: null, first_name: "Unknown", last_name: "" },
            };
          })
        );

        return {
          _id: photo._id,
          user_id: photo.user_id,
          file_name: photo.file_name,
          date_time: photo.date_time,
          comments,
        };
      })
    );

    res.status(200).json(result);
  } catch (err) {
    console.error("photosOfUser error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET /commentsOfUser/:id
router.get("/commentsOfUser/:id", async (req, res) => {
  try {
    const userId = req.params.id;
    const photos = await Photo.find({});
    let result = [];

    photos.forEach((photo) => {
      (photo.comments || []).forEach((c) => {
        if (String(c.user_id) === String(userId)) {
          result.push({
            _id: c._id,
            comment: c.comment,
            date_time: c.date_time,
            photo: {
              _id: photo._id,
              file_name: photo.file_name,
            },
          });
        }
      });
    });

    res.status(200).json(result);
  } catch (err) {
    console.error("commentsOfUser error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// POST /commentsOfPhoto/:photo_id
router.post("/commentsOfPhoto/:photo_id", async (req, res) => {
  const { comment } = req.body;
  if (!comment || comment.trim() === "") {
    return res.status(400).json({ message: "Comment không được để trống" });
  }
  try {
    const photo = await Photo.findById(req.params.photo_id);
    if (!photo) return res.status(404).json({ message: "Không tìm thấy ảnh" });

    photo.comments.push({
      comment: comment.trim(),
      user_id: req.userId, // lấy từ JWT middleware
      date_time: new Date(),
    });
    await photo.save();
    return res.status(200).json({ message: "Thêm comment thành công" });
  } catch (err) {
    return res.status(500).json({ message: "Lỗi server" });
  }
});

module.exports = router;
