const express = require("express");
const { getDb } = require("../db");
const router = express.Router();

router.get("/", (req, res) => {
  try {
    const db = getDb();
    res.json({ success: true, data: db.all("SELECT * FROM plans WHERE is_active=1") });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
