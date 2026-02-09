import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";

const app = express();
const PORT = process.env.PORT || 5050;
const DB_PATH = path.join(process.cwd(), "db.json");

app.use(cors());
app.use(express.json());

const readDb = () => {
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw);
};

const writeDb = (db) => {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
};

app.get("/api/health", (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.get("/api/menu", (req, res) => {
  const db = readDb();
  res.json(db.menu);
});

app.post("/api/menu", (req, res) => {
  const db = readDb();
  const item = { ...req.body, id: `m${Date.now()}` };
  db.menu.unshift(item);
  writeDb(db);
  res.status(201).json(item);
});

app.put("/api/menu/:id", (req, res) => {
  const db = readDb();
  db.menu = db.menu.map((item) =>
    item.id === req.params.id ? { ...item, ...req.body } : item,
  );
  writeDb(db);
  res.json({ ok: true });
});

app.delete("/api/menu/:id", (req, res) => {
  const db = readDb();
  db.menu = db.menu.filter((item) => item.id !== req.params.id);
  writeDb(db);
  res.json({ ok: true });
});

app.get("/api/orders", (req, res) => {
  const db = readDb();
  res.json(db.orders);
});

app.post("/api/orders", (req, res) => {
  const db = readDb();
  const order = {
    ...req.body,
    id: `ORDER-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${String(db.orders.length + 1).padStart(4, "0")}`,
    status: "Pending",
    time: new Date().toISOString(),
  };
  db.orders.unshift(order);
  writeDb(db);
  res.status(201).json(order);
});

app.put("/api/orders/:id/status", (req, res) => {
  const db = readDb();
  db.orders = db.orders.map((order) =>
    order.id === req.params.id
      ? { ...order, status: req.body.status || order.status }
      : order,
  );
  writeDb(db);
  res.json({ ok: true });
});

app.post("/api/admin/login", (req, res) => {
  const { id, password } = req.body;
  const db = readDb();
  const admin = db.admins.find((a) => a.id === id && a.password === password);
  if (!admin)
    return res.status(401).json({ ok: false, message: "Invalid credentials" });
  res.json({ ok: true, id: admin.id });
});

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
