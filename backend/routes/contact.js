const express = require("express");
const { getDb } = require("../db");
const router = express.Router();

router.post("/", (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !email || !subject || !message)
    return res.status(400).json({ success: false, message: "All fields are required" });
  try {
    const db = getDb();
    db.run("INSERT INTO contacts (name,email,phone,subject,message) VALUES (?,?,?,?,?)",
      [name.trim(), email.trim().toLowerCase(), phone||null, subject.trim(), message.trim()]);
    res.json({ success: true, message: "Thank you! We'll get back to you within 24 hours." });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get("/", (req, res) => {
  try {
    const db = getDb();
    res.json({ success: true, data: db.all("SELECT * FROM contacts ORDER BY created_at DESC LIMIT 100") });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
