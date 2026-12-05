require("dotenv").config();
const express = require("express");
const path = require("path");
const session = require("express-session");
const connectPgSimple = require("connect-pg-simple");
const bcrypt = require("bcryptjs");
const helmet = require("helmet");
const morgan = require("morgan");
const { initializeDatabase, readDB, writeDB, pool } = require("./database");
const { requireLogin, requireAdmin } = require("./middleware/auth");

const app = express();

app.set("trust proxy", 1);

const PORT = Number(process.env.PORT) || 3000;
const FRONTEND = path.join(__dirname, "..", "frontend");

app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan("dev"));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
const PgSession = connectPgSimple(session);

app.use(session({
  store: new PgSession({
    pool: pool,
    tableName: "user_sessions",
    createTableIfMissing: true
  }),
  name: "stopnshop.sid",
  secret: process.env.SESSION_SECRET || "development-only-change-this-secret",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000
  }
}));

app.use(express.static(FRONTEND));

const cleanUser = user => ({ id: user.id, name: user.name, email: user.email, phone: user.phone || "", role: user.role });
const money = n => Math.round(Number(n) * 100) / 100;

async function ensureAdmin() {
  const db = readDB();
  const email = String(process.env.ADMIN_EMAIL || "admin@stopnshop.local").toLowerCase();
  if (!db.users.some(u => u.email === email)) {
    const password = process.env.ADMIN_PASSWORD || "ChangeThisAdminPassword123!";
    db.users.push({
      id: Date.now(), name: process.env.ADMIN_NAME || "Store Administrator",
      email, phone: "", passwordHash: await bcrypt.hash(password, 12),
      role: "admin", createdAt: new Date().toISOString()
    });
    await writeDB(db);
    console.log("Admin account created:", email);
    if (!process.env.ADMIN_PASSWORD) console.warn("IMPORTANT: Change the default admin password in your .env file.");
  }
}

app.get("/api/health", (req, res) => res.json({ ok: true, store: process.env.STORE_NAME || "STOP N SHOP" }));
app.get("/api/config", (req, res) => res.json({
  storeName: process.env.STORE_NAME || "STOP N SHOP",
  whatsappNumber: process.env.WHATSAPP_NUMBER || ""
}));

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body || {};
    if (!name || !email || !password) return res.status(400).json({ error: "Name, email and password are required." });
    if (String(password).length < 8) return res.status(400).json({ error: "Password must be at least 8 characters." });
    const db = readDB();
    const normalizedEmail = String(email).trim().toLowerCase();
    if (db.users.some(u => u.email === normalizedEmail)) return res.status(409).json({ error: "An account with this email already exists." });
    const user = {
      id: Date.now(), name: String(name).trim(), email: normalizedEmail, phone: String(phone || "").trim(),
      passwordHash: await bcrypt.hash(password, 12), role: "customer", createdAt: new Date().toISOString()
    };
    db.users.push(user);
  await writeDB(db);
    req.session.user = cleanUser(user);

req.session.save(saveErr => {
  if (saveErr) {
    return res.status(500).json({ error: "Could not save your account session." });
  }

  res.status(201).json({ user: cleanUser(user) });
});
  } catch (e) { res.status(500).json({ error: "Could not create account." }); }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body || {};
  const db = readDB();

  const user = db.users.find(
    u => u.email === String(email || "").trim().toLowerCase()
  );

  if (!user || !(await bcrypt.compare(String(password || ""), user.passwordHash))) {
    return res.status(401).json({ error: "Email or password is incorrect." });
  }

  req.session.regenerate(err => {
    if (err) {
      return res.status(500).json({ error: "Could not start your session." });
    }

    req.session.user = cleanUser(user);

    req.session.save(saveErr => {
      if (saveErr) {
        return res.status(500).json({ error: "Could not save your login session." });
      }

      res.json({ user: cleanUser(user) });
    });
  });
});
app.get("/api/auth/me", (req, res) => res.json({ user: req.session.user || null }));
app.post("/api/auth/logout", (req, res) => req.session.destroy(() => {
  res.clearCookie("stopnshop.sid"); res.json({ success: true });
}));

app.get("/api/products", (req, res) => {
  const db = readDB();
  let products = db.products.filter(p => p.active !== false);
  const q = String(req.query.q || "").toLowerCase().trim();
  const category = String(req.query.category || "");
  if (q) products = products.filter(p => (p.name + " " + p.category + " " + p.description).toLowerCase().includes(q));
  if (category) products = products.filter(p => p.category === category);
  if (req.query.featured === "true") products = products.filter(p => p.featured);
  res.json(products);
});
app.get("/api/products/:id", (req, res) => {
  const product = readDB().products.find(p => p.id === Number(req.params.id) && p.active !== false);
  if (!product) return res.status(404).json({ error: "Product not found." });
  res.json(product);
});

app.post("/api/orders", requireLogin, async (req, res) => {
  const { items, customer, notes } = req.body || {};
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: "Your cart is empty." });
  if (!customer || !customer.name || !customer.phone || !customer.address) {
    return res.status(400).json({ error: "Please provide your name, phone number and delivery address." });
  }
  const db = readDB();
  const orderItems = [];
  for (const item of items) {
    const product = db.products.find(p => p.id === Number(item.id) && p.active !== false);
    const quantity = Math.floor(Number(item.quantity));
    if (!product || !Number.isFinite(quantity) || quantity < 1 || quantity > 99) {
      return res.status(400).json({ error: "One or more cart items are invalid. Please refresh your cart." });
    }
    if (product.stock < quantity) return res.status(409).json({ error: `${product.name} has only ${product.stock} available.` });
    orderItems.push({ productId: product.id, name: product.name, price: money(product.price), quantity, image: product.image });
  }
  const subtotal = money(orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const deliveryFee = subtotal >= 100000 ? 0 : 2500;
  const order = {
    id: "SNS-" + Date.now().toString().slice(-9), userId: req.session.user.id,
    customer: { name: String(customer.name).trim(), phone: String(customer.phone).trim(), address: String(customer.address).trim() },
    items: orderItems, notes: String(notes || "").trim(), subtotal, deliveryFee,
    total: money(subtotal + deliveryFee), paymentMethod: "Arrange payment on WhatsApp",
    status: "Order received", createdAt: new Date().toISOString(),
    timeline: ["Order received"]
  };
  for (const item of orderItems) {
    const product = db.products.find(p => p.id === item.productId);
    product.stock -= item.quantity;
  }
  db.orders.unshift(order);
  await writeDB(db);
  res.status(201).json({ order });
});
app.get("/api/orders/mine", requireLogin, (req, res) => {
  res.json(readDB().orders.filter(o => o.userId === req.session.user.id));
});

app.get("/api/admin/summary", requireAdmin, (req, res) => {
  const db = readDB();
  res.json({
    products: db.products.length, customers: db.users.filter(u => u.role === "customer").length,
    orders: db.orders.length,
    revenue: money(db.orders.filter(o => o.status !== "Cancelled").reduce((s, o) => s + o.total, 0)),
    pending: db.orders.filter(o => o.status === "Order received").length
  });
});
app.get("/api/admin/products", requireAdmin, (req, res) => res.json(readDB().products));
app.post("/api/admin/products", requireAdmin, async (req, res) => {
  const { name, category, description, price, stock, unit, image, oldPrice, featured } = req.body || {};
  if (!name || !category || !Number.isFinite(Number(price)) || Number(price) < 0) return res.status(400).json({ error: "Name, category and a valid price are required." });
  const db = readDB();
  const product = {
    id: Date.now(), name: String(name).trim(), category: String(category).trim(),
    description: String(description || "").trim(), price: money(price),
    oldPrice: oldPrice ? money(oldPrice) : null, stock: Math.max(0, Math.floor(Number(stock) || 0)),
    unit: String(unit || "1 unit"), image: String(image || ""), featured: Boolean(featured), active: true
  };
  db.products.unshift(product);
  await writeDB(db);
  res.status(201).json(product);
});
app.patch("/api/admin/products/:id", requireAdmin, async (req, res) => {
  const db = readDB(); const p = db.products.find(x => x.id === Number(req.params.id));
  if (!p) return res.status(404).json({ error: "Product not found." });
  const allowed = ["name","category","description","price","oldPrice","stock","unit","image","featured","active"];
  for (const key of allowed) if (req.body[key] !== undefined) p[key] = req.body[key];
  p.price = money(p.price); p.stock = Math.max(0, Math.floor(Number(p.stock) || 0));
  await writeDB(db);
  res.json(p);
});
app.delete("/api/admin/products/:id", requireAdmin, async (req, res) => {
  const db = readDB(); const p = db.products.find(x => x.id === Number(req.params.id));
  if (!p) return res.status(404).json({ error: "Product not found." });
  p.active = false;
  await writeDB(db);
  res.json({ success: true });
});
app.get("/api/admin/orders", requireAdmin, (req, res) => res.json(readDB().orders));
app.patch("/api/admin/orders/:id", requireAdmin, async (req, res) => {
  const statuses = ["Order received","Confirmed","Processing","Ready for delivery","Delivered","Cancelled"];
  const { status } = req.body || {};
  if (!statuses.includes(status)) return res.status(400).json({ error: "Invalid order status." });
  const db = readDB(); const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found." });
  order.status = status; order.timeline = order.timeline || [];
  if (order.timeline[order.timeline.length - 1] !== status) order.timeline.push(status);
  order.updatedAt = new Date().toISOString();
  await writeDB(db);
  res.json(order);
});
app.get("/api/admin/customers", requireAdmin, (req, res) => res.json(readDB().users.filter(u => u.role === "customer").map(cleanUser)));

app.get("/admin", (req, res) => res.sendFile(path.join(FRONTEND, "admin.html")));
app.get("/", (req, res) => res.sendFile(path.join(FRONTEND, "index.html")));
app.use((req, res) => {
  if (req.path.startsWith("/api/")) return res.status(404).json({ error: "API route not found." });
  res.status(404).sendFile(path.join(FRONTEND, "404.html"));
});

initializeDatabase()
  .then(() => ensureAdmin())
  .then(() => app.listen(PORT, () => console.log(`STOP N SHOP running at http://localhost:${PORT}`)))
  .catch(err => { console.error("Startup failed:", err); process.exit(1); });
