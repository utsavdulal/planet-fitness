const express = require("express");
const { getDb } = require("../db");
const { authenticate, requireAdmin } = require("../middleware/auth");
const router = express.Router();
router.use(authenticate, requireAdmin);

function countVal(row) {
  if (!row) return 0;
  // sql.js may return key as "COUNT(*)" or "count"
  return row.count ?? row["COUNT(*)"] ?? 0;
}

router.get("/stats", (req, res) => {
  try {
    const db = getDb();
    const totalMembers   = db.get("SELECT COUNT(*) as count FROM members WHERE role='member'");
    const activeMembers  = db.get("SELECT COUNT(*) as count FROM members WHERE is_active=1 AND role='member'");
    const unreadContacts = db.get("SELECT COUNT(*) as count FROM contacts WHERE status='unread'");
    const pendingReviews = db.get("SELECT COUNT(*) as count FROM reviews WHERE is_approved=0");
    const recentContacts = db.all("SELECT * FROM contacts ORDER BY created_at DESC LIMIT 5");
    const membersByPlan  = db.all("SELECT plan, COUNT(*) as count FROM members WHERE role='member' GROUP BY plan");
    res.json({ success: true, data: {
      totalMembers:  countVal(totalMembers),
      activeMembers: countVal(activeMembers),
      unreadContacts:countVal(unreadContacts),
      pendingReviews:countVal(pendingReviews),
      recentContacts,
      membersByPlan
    }});
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get("/members", (req, res) => {
  try {
    const db = getDb();
    res.json({ success: true, data: db.all("SELECT id,name,email,phone,plan,plan_expiry,is_active,joined_at FROM members WHERE role='member' ORDER BY joined_at DESC") });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put("/members/:id", (req, res) => {
  try {
    const { plan, plan_expiry, is_active } = req.body;
    const db = getDb();
    db.run("UPDATE members SET plan=?,plan_expiry=?,is_active=?,updated_at=datetime('now') WHERE id=?",
      [plan, plan_expiry||null, is_active!==undefined?is_active:1, req.params.id]);
    res.json({ success: true, message: "Member updated" });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

router.delete("/members/:id", (req, res) => {
  try {
    const db = getDb();
    db.run("UPDATE members SET is_active=0 WHERE id=?", [req.params.id]);
    res.json({ success: true, message: "Member deactivated" });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get("/contacts", (req, res) => {
  try {
    const db = getDb();
    res.json({ success: true, data: db.all("SELECT * FROM contacts ORDER BY created_at DESC") });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put("/contacts/:id", (req, res) => {
  try {
    const db = getDb();
    db.run("UPDATE contacts SET status=? WHERE id=?", [req.body.status, req.params.id]);
    res.json({ success: true, message: "Contact updated" });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get("/reviews", (req, res) => {
  try {
    const db = getDb();
    res.json({ success: true, data: db.all("SELECT * FROM reviews ORDER BY created_at DESC") });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put("/reviews/:id", (req, res) => {
  try {
    const db = getDb();
    db.run("UPDATE reviews SET is_approved=? WHERE id=?", [req.body.is_approved?1:0, req.params.id]);
    res.json({ success: true, message: "Review updated" });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post("/subscriptions", (req, res) => {
  const { member_id, plan_id, start_date, end_date, amount_paid, payment_method, notes } = req.body;
  if (!member_id||!plan_id||!start_date||!end_date||!amount_paid)
    return res.status(400).json({ success: false, message: "Missing required fields" });
  try {
    const db = getDb();
    db.run("INSERT INTO subscriptions (member_id,plan_id,start_date,end_date,amount_paid,payment_method,notes) VALUES (?,?,?,?,?,?,?)",
      [member_id,plan_id,start_date,end_date,amount_paid,payment_method||"cash",notes||null]);
    const plan = db.get("SELECT name FROM plans WHERE id=?", [plan_id]);
    if (plan) db.run("UPDATE members SET plan=?,plan_expiry=? WHERE id=?", [plan.name.toLowerCase(), end_date, member_id]);
    res.status(201).json({ success: true, message: "Subscription added" });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get("/announcements", (req, res) => {
  try {
    const db = getDb();
    res.json({ success: true, data: db.all("SELECT * FROM announcements ORDER BY created_at DESC") });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post("/announcements", (req, res) => {
  const { title, content } = req.body;
  if (!title||!content) return res.status(400).json({ success: false, message: "Title and content required" });
  try {
    const db = getDb();
    db.run("INSERT INTO announcements (title,content) VALUES (?,?)", [title, content]);
    res.status(201).json({ success: true, message: "Announcement created" });
  } catch(err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
