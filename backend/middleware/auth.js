const jwt = require("jsonwebtoken");
const { getDb } = require("../db");

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer "))
    return res.status(401).json({ success: false, message: "No token provided" });
  try {
    const decoded = jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET || "pfi_secret");
    const db = getDb();
    const member = db.get("SELECT id,name,email,role,plan FROM members WHERE id=? AND is_active=1", [decoded.id]);
    if (!member) return res.status(401).json({ success: false, message: "Invalid token" });
    req.user = member;
    next();
  } catch(err) { return res.status(401).json({ success: false, message: "Invalid or expired token" }); }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin")
    return res.status(403).json({ success: false, message: "Admin access required" });
  next();
}

module.exports = { authenticate, requireAdmin };
