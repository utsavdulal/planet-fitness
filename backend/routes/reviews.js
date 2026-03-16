const express = require("express");
const { getDb } = require("../db");
const { authenticate } = require("../middleware/auth");
const router = express.Router();

router.get("/", (req, res) => {
  try {
    const db = getDb();
    res.json({ success: true, data: db.all("SELECT id,member_name,rating,review_text,created_at FROM reviews WHERE is_approved=1 ORDER BY created_at DESC") });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post("/", authenticate, (req, res) => {
  const { rating, review_text } = req.body;
  if (!rating || !review_text) return res.status(400).json({ success: false, message: "Rating and review text required" });
  if (rating < 1 || rating > 5) return res.status(400).json({ success: false, message: "Rating must be 1-5" });
  try {
    const db = getDb();
    db.run("INSERT INTO reviews (member_name,rating,review_text) VALUES (?,?,?)", [req.user.name, parseInt(rating), review_text.trim()]);
    res.status(201).json({ success: true, message: "Review submitted! It will appear after approval." });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
