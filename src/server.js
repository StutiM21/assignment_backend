require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

// --- Connect PostgreSQL ---
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Create users table if not exists
pool.query(`
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
  );
`);

// --- Register ---
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
  if (exists.rows.length > 0) {
    return res.status(400).json({ message: "Email already exists" });
  }

  const hash = await bcrypt.hash(password, 10);

  await pool.query(
    "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)",
    [name, email, hash]
  );

  res.json({ message: "User registered" });
});

// --- Login ---
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const result = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
  const user = result.rows[0];
  if (!user) return res.status(400).json({ message: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(400).json({ message: "Invalid credentials" });

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
  res.json({ token });
});

// --- Protected Route ---
app.get("/me", async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token" });

  try {
    const data = jwt.verify(token, process.env.JWT_SECRET);
    const user = await pool.query(
      "SELECT id, name, email FROM users WHERE id=$1",
      [data.id]
    );
    res.json(user.rows[0]);
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
});

// --- Create Task ---
app.post("/task", async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token" });

  const { title } = req.body;
  if (!title) return res.status(400).json({ message: "Title required" });

  try {
    const data = jwt.verify(token, process.env.JWT_SECRET);
    await pool.query(
      "INSERT INTO tasks (user_id, title) VALUES ($1, $2)",
      [data.id, title]
    );
    res.json({ message: "Task added" });
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
});

// --- Get Tasks ---
app.get("/task", async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token" });

  try {
    const data = jwt.verify(token, process.env.JWT_SECRET);
    const result = await pool.query(
      "SELECT id, title FROM tasks WHERE user_id=$1 ORDER BY id DESC",
      [data.id]
    );
    res.json(result.rows);
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
});

// --- Delete Task ---
app.delete("/task/:id", async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token" });

  const { id } = req.params;

  try {
    const data = jwt.verify(token, process.env.JWT_SECRET);
    await pool.query(
      "DELETE FROM tasks WHERE id=$1 AND user_id=$2",
      [id, data.id]
    );
    res.json({ message: "Task deleted" });
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
});

// ---------- Update profile ----------
app.put("/me", async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token" });

  try {
    const data = jwt.verify(token, process.env.JWT_SECRET);
    const { name, email, password } = req.body;

    // minimal server-side validation
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: "Invalid email" });
    }
    if (password && password.length < 6) {
      return res.status(400).json({ message: "Password too short (min 6)" });
    }

    // if updating password, hash it
    if (password) {
      const hash = await bcrypt.hash(password, 10);
      await pool.query(
        "UPDATE users SET name = COALESCE($1, name), email = COALESCE($2, email), password_hash = COALESCE($3, password_hash) WHERE id = $4",
        [name || null, email || null, hash || null, data.id]
      );
    } else {
      await pool.query(
        "UPDATE users SET name = COALESCE($1, name), email = COALESCE($2, email) WHERE id = $3",
        [name || null, email || null, data.id]
      );
    }

    const updated = await pool.query("SELECT id, name, email FROM users WHERE id=$1", [data.id]);
    res.json({ message: "Profile updated", user: updated.rows[0] });
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
});

// ---------- Update task ----------
app.put("/task/:id", async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token" });

  const { id } = req.params;
  const { title } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ message: "Title required" });

  try {
    const data = jwt.verify(token, process.env.JWT_SECRET);
    const result = await pool.query(
      "UPDATE tasks SET title=$1 WHERE id=$2 AND user_id=$3 RETURNING id, title",
      [title, id, data.id]
    );
    if (result.rowCount === 0) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task updated", task: result.rows[0] });
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
});


// --- Start Server ---
app.listen(process.env.PORT, () => {
  console.log("Backend running on port", process.env.PORT);
});
