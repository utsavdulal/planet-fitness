const express  = require("express");
const bcrypt   = require("bcryptjs");
const jwt      = require("jsonwebtoken");
const { getDb } = require("../db");
const { authenticate } = require("../middleware/auth");
const router = express.Router();
const SECRET = process.env.JWT_SECRET || "pfi_secret";

router.post("/register", (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ success: false, message: "Name, email and password required" });
  if (password.length < 6) return res.status(400).json({ success: false, message: "Password min 6 characters" });
  try {
    const db = getDb();
    if (db.get("SELECT id FROM members WHERE email = ?", [email.toLowerCase()]))
      return res.status(409).json({ success: false, message: "Email already registered" });
    const hashed = bcrypt.hashSync(password, 10);
    const result = db.run("INSERT INTO members (name,email,phone,password) VALUES (?,?,?,?)", [name, email.toLowerCase(), phone||null, hashed]);
    const token = jwt.sign({ id: result.lastInsertRowid }, SECRET, { expiresIn: "7d" });
    res.status(201).json({ success: true, message: "Welcome to Planet Fitness Itahari!", token, user: { id: result.lastInsertRowid, name, email, role: "member", plan: "basic" } });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ success: false, message: "Email and password required" });
  try {
    const db = getDb();
    const member = db.get("SELECT * FROM members WHERE email = ? AND is_active = 1", [email.toLowerCase()]);
    if (!member || !bcrypt.compareSync(password, member.password))
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    const token = jwt.sign({ id: member.id }, SECRET, { expiresIn: "7d" });
    res.json({ success: true, message: "Login successful", token, user: { id: member.id, name: member.name, email: member.email, role: member.role, plan: member.plan } });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get("/me", authenticate, (req, res) => res.json({ success: true, user: req.user }));

router.put("/change-password", authenticate, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 6) return res.status(400).json({ success: false, message: "Invalid password data" });
  try {
    const db = getDb();
    const member = db.get("SELECT password FROM members WHERE id = ?", [req.user.id]);
    if (!bcrypt.compareSync(currentPassword, member.password)) return res.status(401).json({ success: false, message: "Current password incorrect" });
    db.run("UPDATE members SET password=?, updated_at=datetime('now') WHERE id=?", [bcrypt.hashSync(newPassword,10), req.user.id]);
    res.json({ success: true, message: "Password changed successfully" });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
