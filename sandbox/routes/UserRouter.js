const express = require("express");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");

const router = express.Router();

// GET /user/list
router.get("/list", async (req, res) => {
  try {
    const users = await User.find({}, "_id first_name last_name");
    const allPhotos = await Photo.find({});

    const result = users.map((user) => {
      const photoCount = allPhotos.filter(
        (p) => p.user_id.toString() === user._id.toString()
      ).length;

      let commentCount = 0;
      allPhotos.forEach((photo) => {
        (photo.comments || []).forEach((c) => {
          if (c.user_id.toString() === user._id.toString()) {
            commentCount++;
          }
        });
      });

      return {
        _id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        photoCount,
        commentCount,
      };
    });

    res.status(200).json(result);
  } catch (err) {
    console.error("user list error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET /user/:id
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(
      req.params.id,
      "_id first_name last_name location description occupation"
    );

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json(user);
  } catch (err) {
    console.error("user detail error:", err);
    res.status(400).json({ error: "Invalid user id" });
  }
});

module.exports = router;
