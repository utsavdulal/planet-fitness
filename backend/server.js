/* ==========================================
   Planet Fitness Itahari — Express Backend
   ========================================== */
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/auth");
const memberRoutes = require("./routes/members");
const contactRoutes = require("./routes/contact");
const reviewRoutes = require("./routes/reviews");
const adminRoutes = require("./routes/admin");
const planRoutes = require("./routes/plans");

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Security & Middleware ----------
app.use(helmet({
  contentSecurityPolicy: false, // Allow inline scripts for simplicity
}));
app.use(cors({ origin: "*" }));
app.use(morgan("dev"));
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

// ---------- Rate Limiting ----------
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 100,
  message: { success: false, message: "Too many requests. Please try again later." },
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: { success: false, message: "Too many messages sent. Please try again in an hour." },
});

app.use("/api", apiLimiter);

// ---------- Serve Frontend ----------
app.use(express.static(path.join(__dirname, "../frontend")));

// ---------- API Routes ----------
app.use("/api/auth", authRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/contact", contactLimiter, contactRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/plans", planRoutes);

// ---------- Health Check ----------
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Planet Fitness Itahari API is running 💪", timestamp: new Date().toISOString() });
});

// ---------- SPA Fallback ----------
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// ---------- Error Handler ----------
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

const { initDb } = require("./db");
initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🏋️  Planet Fitness Itahari running on http://localhost:${PORT}`);
    console.log(`📊 Admin: http://localhost:${PORT}/admin.html`);
    console.log(`🔑 API:   http://localhost:${PORT}/api\n`);
  });
}).catch(err => {
  console.error("Failed to initialize database:", err);
  process.exit(1);
});
