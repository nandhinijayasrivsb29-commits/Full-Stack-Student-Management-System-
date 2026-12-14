const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "student_db",
  port: process.env.DB_PORT || 3306,
});

// Create table automatically if not exists
db.query(`
  CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    rollNo VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    course VARCHAR(100) NOT NULL
  )
`);

// READ & SEARCH
app.get("/api/students", (req, res) => {
  const search = req.query.search || "";
  const sql = "SELECT * FROM students WHERE name LIKE ? OR rollNo LIKE ? OR course LIKE ? ORDER BY id DESC";
  const term = `%${search}%`;
  db.query(sql, [term, term, term], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// CREATE
app.post("/api/students", (req, res) => {
  const { name, rollNo, email, phone, course } = req.body;
  const sql = "INSERT INTO students (name, rollNo, email, phone, course) VALUES (?, ?, ?, ?, ?)";
  db.query(sql, [name, rollNo, email, phone, course], (err, result) => {
    if (err) return res.status(400).json({ error: err.message });
    res.status(201).json({ id: result.insertId, name, rollNo, email, phone, course });
  });
});

// UPDATE
app.put("/api/students/:id", (req, res) => {
  const { name, rollNo, email, phone, course } = req.body;
  const sql = "UPDATE students SET name=?, rollNo=?, email=?, phone=?, course=? WHERE id=?";
  db.query(sql, [name, rollNo, email, phone, course, req.params.id], (err) => {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ id: req.params.id, name, rollNo, email, phone, course });
  });
});

// DELETE
app.delete("/api/students/:id", (req, res) => {
  db.query("DELETE FROM students WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Deleted successfully" });
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
