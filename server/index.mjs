import http from "node:http";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "voltix.db");
const PORT = Number(process.env.PORT || 3001);
const SESSION_COOKIE = "voltix_session";

const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT DEFAULT '',
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    created_at TEXT NOT NULL,
    last_login_at TEXT
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    user_id INTEGER,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    total INTEGER NOT NULL,
    item_count INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  );
`);

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const cookies = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    cookies[key] = val;
  }
  return cookies;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 1e6) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, payload, extraHeaders = {}) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    ...extraHeaders,
  });
  res.end(JSON.stringify(payload));
}

function getSessionUser(req) {
  const cookies = parseCookies(req);
  const token = cookies[SESSION_COOKIE];
  if (!token) return null;

  const tokenHash = hashToken(token);
  const row = db
    .prepare(
      `SELECT s.expires_at, u.id, u.name, u.email, u.phone, u.created_at, u.last_login_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash);

  if (!row) return null;
  if (row.expires_at < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
  };
}

function createSessionCookie(userId, rememberMe) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const maxAgeSec = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24;
  const expiresAt = Date.now() + maxAgeSec * 1000;

  db.prepare(
    "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)"
  ).run(tokenHash, userId, expiresAt, new Date().toISOString());

  return `${SESSION_COOKIE}=${encodeURIComponent(rawToken)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}`;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isStrongPassword(password) {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password)
  );
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;

  try {
    if (req.method === "GET" && pathname === "/api/health") {
      return sendJson(res, 200, { ok: true, db: "sqlite" });
    }

    if (req.method === "GET" && pathname === "/api/auth/me") {
      const user = getSessionUser(req);
      return sendJson(res, 200, { user });
    }

    if (req.method === "POST" && pathname === "/api/auth/register") {
      const body = await readJsonBody(req);
      const name = String(body.name || "").trim();
      const email = String(body.email || "").trim().toLowerCase();
      const phone = String(body.phone || "").trim();
      const password = String(body.password || "");
      const rememberMe = Boolean(body.rememberMe);

      if (name.length < 2) {
        return sendJson(res, 400, { error: "Please enter your full name (min 2 characters)." });
      }
      if (!isValidEmail(email)) {
        return sendJson(res, 400, { error: "Please enter a valid email address." });
      }
      if (!isStrongPassword(password)) {
        return sendJson(res, 400, {
          error: "Password must be 8+ characters with uppercase, lowercase, and a number.",
        });
      }

      const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
      if (existing) {
        return sendJson(res, 409, { error: "An account with this email already exists." });
      }

      const { salt, hash } = hashPassword(password);
      const now = new Date().toISOString();

      const info = db
        .prepare(
          `INSERT INTO users (name, email, phone, password_hash, password_salt, created_at, last_login_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(name, email, phone, hash, salt, now, now);

      const userId = Number(info.lastInsertRowid);
      const cookie = createSessionCookie(userId, rememberMe);

      return sendJson(
        res,
        201,
        {
          user: { id: userId, name, email, phone, createdAt: now, lastLoginAt: now },
        },
        { "Set-Cookie": cookie }
      );
    }

    if (req.method === "POST" && pathname === "/api/auth/login") {
      const body = await readJsonBody(req);
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const rememberMe = Boolean(body.rememberMe);

      if (!email || !password) {
        return sendJson(res, 400, { error: "Email and password are required." });
      }

      const user = db
        .prepare(
          "SELECT id, name, email, phone, password_hash, password_salt, created_at FROM users WHERE email = ?"
        )
        .get(email);

      if (!user || !verifyPassword(password, user.password_salt, user.password_hash)) {
        return sendJson(res, 401, { error: "Invalid email or password." });
      }

      const now = new Date().toISOString();
      db.prepare("UPDATE users SET last_login_at = ? WHERE id = ?").run(now, user.id);
      const cookie = createSessionCookie(user.id, rememberMe);

      return sendJson(
        res,
        200,
        {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            createdAt: user.created_at,
            lastLoginAt: now,
          },
        },
        { "Set-Cookie": cookie }
      );
    }

    if (req.method === "POST" && pathname === "/api/auth/logout") {
      const cookies = parseCookies(req);
      const token = cookies[SESSION_COOKIE];
      if (token) {
        db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
      }
      return sendJson(
        res,
        200,
        { ok: true },
        { "Set-Cookie": `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0` }
      );
    }

    if (req.method === "POST" && pathname === "/api/auth/change-password") {
      const sessionUser = getSessionUser(req);
      if (!sessionUser) {
        return sendJson(res, 401, { error: "Please sign in first." });
      }

      const body = await readJsonBody(req);
      const currentPassword = String(body.currentPassword || "");
      const newPassword = String(body.newPassword || "");

      const userRow = db
        .prepare("SELECT password_hash, password_salt FROM users WHERE id = ?")
        .get(sessionUser.id);

      if (!userRow || !verifyPassword(currentPassword, userRow.password_salt, userRow.password_hash)) {
        return sendJson(res, 401, { error: "Current password is incorrect." });
      }

      if (!isStrongPassword(newPassword)) {
        return sendJson(res, 400, {
          error: "New password must be 8+ characters with uppercase, lowercase, and a number.",
        });
      }

      const { salt, hash } = hashPassword(newPassword);
      db.prepare("UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?").run(
        hash,
        salt,
        sessionUser.id
      );

      return sendJson(res, 200, { ok: true, message: "Password updated securely." });
    }

    if (req.method === "GET" && pathname === "/api/orders") {
      const sessionUser = getSessionUser(req);
      if (!sessionUser) {
        return sendJson(res, 200, { orders: [] });
      }
      const rows = db
        .prepare(
          `SELECT id, customer_name, payment_method, total, item_count, created_at
           FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`
        )
        .all(sessionUser.id);

      return sendJson(res, 200, {
        orders: rows.map((r) => ({
          id: r.id,
          name: r.customer_name,
          paymentMethod: r.payment_method,
          total: r.total,
          itemCount: r.item_count,
          date: new Date(r.created_at).toLocaleDateString("en-IN"),
        })),
      });
    }

    if (req.method === "POST" && pathname === "/api/orders") {
      const sessionUser = getSessionUser(req);
      const body = await readJsonBody(req);
      const orderId = `VLT-${Math.floor(100000 + Math.random() * 900000)}`;
      const now = new Date().toISOString();

      db.prepare(
        `INSERT INTO orders (id, user_id, customer_name, phone, address, payment_method, total, item_count, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        orderId,
        sessionUser ? sessionUser.id : null,
        String(body.name || "Guest"),
        String(body.phone || ""),
        String(body.address || ""),
        String(body.paymentMethod || "Cash on Delivery"),
        Number(body.total || 0),
        Number(body.itemCount || 1),
        now
      );

      return sendJson(res, 201, {
        order: {
          id: orderId,
          name: String(body.name || "Guest"),
          paymentMethod: String(body.paymentMethod || "Cash on Delivery"),
          total: Number(body.total || 0),
          itemCount: Number(body.itemCount || 1),
          date: new Date(now).toLocaleDateString("en-IN"),
        },
      });
    }

    return sendJson(res, 404, { error: "Not found" });
  } catch (err) {
    return sendJson(res, 500, { error: err instanceof Error ? err.message : "Server error" });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`VOLTIX Auth & SQLite DB server running on http://localhost:${PORT}`);
});
