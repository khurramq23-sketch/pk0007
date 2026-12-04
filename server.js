require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);
const { Pool } = require("pg");
const bcrypt = require("bcryptjs");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_URL?.includes("localhost") ? false : { rejectUnauthorized: false } });

app.set("trust proxy", 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "20kb" }));
app.use(session({
  store: new PgSession({ pool, createTableIfMissing: true }),
  secret: process.env.SESSION_SECRET || "replace-this-before-deploying",
  resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000 }
}));

const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });
const requireUser = (req, res, next) => req.session.userId ? next() : res.status(401).json({ error: "Please log in" });

app.get("/api/health", (req, res) => res.json({ ok: true, app: "PK0007" }));

app.post("/api/auth/register", authLimit, async (req, res) => {
  try {
    const { email, password, displayName } = req.body || {};
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || password.length < 8) {
      return res.status(400).json({ error: "Valid email and password of at least 8 characters required" });
    }
    const hash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      "INSERT INTO users (email, password_hash, display_name) VALUES ($1, $2, $3) RETURNING id, email, display_name, coins",
      [email.toLowerCase(), hash, String(displayName || "Player").slice(0, 40)]
    );
    req.session.userId = result.rows[0].id;
    res.status(201).json({ user: result.rows[0] });
  } catch (e) {
    if (e.code === "23505") return res.status(409).json({ error: "Email already registered" });
    console.error(e); res.status(500).json({ error: "Server error" });
  }
});

app.post("/api/auth/login", authLimit, async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [String(email || "").toLowerCase()]);
    const user = result.rows[0];
    if (!user || !await bcrypt.compare(String(password || ""), user.password_hash)) return res.status(401).json({ error: "Email or password is incorrect" });
    req.session.userId = user.id;
    res.json({ user: { id: user.id, email: user.email, display_name: user.display_name, coins: user.coins } });
  } catch (e) { console.error(e); res.status(500).json({ error: "Server error" }); }
});

app.post("/api/auth/logout", (req, res) => req.session.destroy(() => res.json({ ok: true })));
app.get("/api/me", requireUser, async (req, res) => {
  const result = await pool.query("SELECT id, email, display_name, coins FROM users WHERE id = $1", [req.session.userId]);
  if (!result.rows[0]) return res.status(404).json({ error: "User not found" });
  res.json({ user: result.rows[0] });
});

app.use(express.static(path.join(__dirname, "public")));
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`PK0007 listening on ${port}`));
