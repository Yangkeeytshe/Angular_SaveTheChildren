const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db.config");
const checkToken = require("../middlewares/checkToken");

const router = express.Router();
const SECRET_KEY = "my-secret-key-123";

// Admin login
// Admin login
router.post("/login", (req, res) => {
  const { email, password } = req.body;
  db.query("SELECT * FROM admins WHERE LOWER(email)=LOWER(?)", [email], (err, results) => {
    if (err) return res.status(500).json({ error: "DB error" });
    if (results.length === 0) return res.json({ success: false, error: "Invalid email or password" });

    const admin = results[0];
    bcrypt.compare(password, admin.password, (err, match) => {
      if (err) return res.status(500).json({ error: "Bcrypt error" });
      if (!match) return res.json({ success: false, error: "Invalid email or password" });

      // JWT valid for 7 days
      const token = jwt.sign(
        { id: admin.id, email: admin.email, name: admin.name },
        SECRET_KEY,
        { expiresIn: "7d" }
      );

      res.json({ success: true, token, admin: { id: admin.id, name: admin.name, email: admin.email } });
    });
  });
});// GET ALL EVENTS (ADMIN)
router.get("/events", checkToken, (req, res) => {
  db.query("SELECT * FROM events ORDER BY date", (err, results) => {
    if (err) return res.status(500).json({ error: "DB error" });

    const events = results.map(e => ({
      ...e,
      image: host + (e.image || '/images/default.jpg') // <-- prepend host
    }));

    res.json(events);
  });
});


// Get all registrations
router.get("/registrations", checkToken, (req, res) => {
  db.query(
    `SELECT r.*, e.name as event_name 
     FROM registrations r 
     LEFT JOIN events e ON r.event_id = e.id 
     ORDER BY r.created_at DESC`,
    (err, results) => {
      if (err) return res.status(500).json({ error: "Database error" });
      res.json(results);
    }
  );
});

// CRUD for events
router.post("/events", checkToken, (req, res) => {
  const { name, location, date, time, description, ticket_price } = req.body;
  const formattedDate = date ? new Date(date).toISOString().split("T")[0] : null;
  const query = `INSERT INTO events (name, location, date, time, description, status, image, category, ticket_price)
                 VALUES (?, ?, ?, ?, ?, 'upcoming', '/images/default.jpg', 'General', ?)`;

  db.query(query, [name, location, formattedDate, time || null, description || null, ticket_price], (err, result) => {
    if (err) return res.status(500).json({ error: "Failed to create event" });
    res.json({ success: true, id: result.insertId });
  });
});

router.put("/events/:id", checkToken, (req, res) => {
  const { id } = req.params;
  const { name, location, date, time, description, ticket_price } = req.body;
  const formattedDate = date ? new Date(date).toISOString().split("T")[0] : null;

  const query = `UPDATE events SET name=?, location=?, date=?, time=?, description=?, ticket_price=? WHERE id=?`;
  db.query(query, [name, location, formattedDate, time || null, description || null, ticket_price, id], (err) => {
    if (err) return res.status(500).json({ error: "Update failed" });
    res.json({ success: true });
  });
});

router.delete("/events/:id", checkToken, (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM events WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: "Delete failed" });
    res.json({ success: true });
  });
});

module.exports = router;
