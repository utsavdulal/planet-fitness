const express = require("express");
const { getDb } = require("../db");
const { authenticate } = require("../middleware/auth");
const router = express.Router();

router.get("/me", authenticate, (req, res) => {
  try {
    const db = getDb();
    const member = db.get("SELECT id,name,email,phone,plan,plan_expiry,joined_at FROM members WHERE id=?", [req.user.id]);
    res.json({ success: true, data: member });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put("/me", authenticate, (req, res) => {
  try {
    const { name, phone } = req.body;
    const db = getDb();
    db.run("UPDATE members SET name=?,phone=?,updated_at=datetime('now') WHERE id=?", [name||req.user.name, phone||null, req.user.id]);
    res.json({ success: true, message: "Profile updated" });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get("/me/subscriptions", authenticate, (req, res) => {
  try {
    const db = getDb();
    const subs = db.all("SELECT s.*,p.name as plan_name FROM subscriptions s JOIN plans p ON s.plan_id=p.id WHERE s.member_id=? ORDER BY s.created_at DESC", [req.user.id]);
    res.json({ success: true, data: subs });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
