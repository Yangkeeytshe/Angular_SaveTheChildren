const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { checkToken, SECRET_KEY } = require('../auth.config');
const { upload, deleteOldImage } = require('../upload.config');

// Login route
router.post("/login", (req, res) => {
  const db = req.app.get('db');
  
  console.log('🔍 Login route - db available:', !!db);
  
  if (!db) {
    return res.status(500).json({ success: false, error: "Database not available" });
  }
  
  const { email, password } = req.body;
  console.log("🔐 Login attempt:", email);
  
  db.query("SELECT * FROM admins WHERE LOWER(email) = LOWER(?)", [email], (err, results) => {
    if (err) {
      console.error("❌ Database error:", err);
      return res.status(500).json({ success: false, error: "Server error" });
    }
    
    if (results.length === 0) {
      console.log("❌ No admin found");
      return res.json({ success: false, error: "Invalid email or password" });
    }
    
    const admin = results[0];
    
    bcrypt.compare(password, admin.password, (err, isMatch) => {
      if (err) {
        console.error("❌ Bcrypt error:", err);
        return res.status(500).json({ success: false, error: "Server error" });
      }
      
      if (!isMatch) {
        console.log("❌ Wrong password");
        return res.json({ success: false, error: "Invalid email or password" });
      }
      
      const token = jwt.sign(
        { id: admin.id, email: admin.email, name: admin.name },
        SECRET_KEY,
        { expiresIn: "24h" }
      );
      
      console.log("✅ Login successful:", admin.name);
      
      res.json({
        success: true,
        token: token,
        admin: { id: admin.id, name: admin.name, email: admin.email }
      });
    });
  });
});

// Get registrations
router.get("/registrations", checkToken, (req, res) => {
  const db = req.app.get('db');
  
  console.log('🔍 Registrations route - db available:', !!db);
  
  if (!db) {
    console.error('❌ Database not available!');
    return res.status(500).json({ error: "Database not available" });
  }
  
  console.log("📋 Admin viewing registrations");
  
  const query = `SELECT r.id, r.name, r.email, r.event_id, r.ticket_price, r.donation, r.total_amount, e.name as event_name 
                 FROM registrations r 
                 LEFT JOIN events e ON r.event_id = e.id 
                 ORDER BY r.id DESC`;
  
  db.query(query, (err, results) => {
    if (err) {
      console.error("❌ Database error:", err);
      return res.status(500).json({ error: "Database error", details: err.message });
    }
    console.log(`✅ Returning ${results.length} registrations`);
    res.json(results);
  });
});

// Create event
router.post("/events", checkToken, upload.single('image'), (req, res) => {
  const db = req.app.get('db');
  
  console.log('🔍 Create event - db available:', !!db);
  
  if (!db) {
    console.error('❌ Database not available!');
    if (req.file) deleteOldImage(`/uploads/${req.file.filename}`);
    return res.status(500).json({ error: "Database not available" });
  }
  
  const { name, location, date, time, description, ticket_price } = req.body;
  
  console.log("➕ Creating event:", name);
  console.log("📝 Request body:", req.body);
  console.log("📸 Image:", req.file ? req.file.filename : 'none');
  
  if (!name || !location || !date) {
    console.error("❌ Missing required fields");
    if (req.file) deleteOldImage(`/uploads/${req.file.filename}`);
    return res.status(400).json({ error: "Missing required fields: name, location, date" });
  }
  
  let formattedDate;
  try {
    formattedDate = new Date(date).toISOString().split('T')[0];
  } catch (e) {
    console.error("❌ Invalid date format:", date);
    if (req.file) deleteOldImage(`/uploads/${req.file.filename}`);
    return res.status(400).json({ error: "Invalid date format" });
  }
  
  const image = req.file ? `/uploads/${req.file.filename}` : '/images/default.jpg';
  const priceValue = ticket_price || 0;
  
  const query = `INSERT INTO events (name, location, date, time, description, status, image, category, ticket_price) 
                 VALUES (?, ?, ?, ?, ?, 'upcoming', ?, 'General', ?)`;
  
  db.query(query, [name, location, formattedDate, time || null, description || null, image, priceValue], (err, result) => {
    if (err) {
      console.error("❌ Create error:", err);
      if (req.file) deleteOldImage(`/uploads/${req.file.filename}`);
      return res.status(500).json({ error: "Failed to create event", details: err.message });
    }
    
    console.log("✅ Event created ID:", result.insertId);
    res.json({ 
      success: true, 
      id: result.insertId, 
      message: "Event created successfully", 
      image: image 
    });
  });
});

// Update event
router.put("/events/:id", checkToken, upload.single('image'), (req, res) => {
  const db = req.app.get('db');
  
  console.log('🔍 Update event - db available:', !!db);
  
  if (!db) {
    console.error('❌ Database not available in update route!');
    if (req.file) deleteOldImage(`/uploads/${req.file.filename}`);
    return res.status(500).json({ error: "Database not available" });
  }
  
  const { id } = req.params;
  const { name, location, date, time, description, ticket_price } = req.body;
  
  console.log(`✏️ Updating event ${id}`);
  console.log("📝 Request body:", req.body);
  console.log("📸 Image:", req.file ? req.file.filename : 'no new image');
  
  if (!name || !location || !date) {
    console.error("❌ Missing required fields");
    if (req.file) deleteOldImage(`/uploads/${req.file.filename}`);
    return res.status(400).json({ error: "Missing required fields: name, location, date" });
  }
  
  let formattedDate;
  try {
    formattedDate = new Date(date).toISOString().split('T')[0];
  } catch (e) {
    console.error("❌ Invalid date format:", date);
    if (req.file) deleteOldImage(`/uploads/${req.file.filename}`);
    return res.status(400).json({ error: "Invalid date format" });
  }
  
  db.query("SELECT image FROM events WHERE id = ?", [id], (err, results) => {
    if (err) {
      console.error("❌ Database error:", err);
      if (req.file) deleteOldImage(`/uploads/${req.file.filename}`);
      return res.status(500).json({ error: "Database error" });
    }
    if (results.length === 0) {
      console.error("❌ Event not found:", id);
      if (req.file) deleteOldImage(`/uploads/${req.file.filename}`);
      return res.status(404).json({ error: "Event not found" });
    }
    
    let imageUrl = results[0].image;
    
    if (req.file) {
      if (imageUrl && imageUrl.startsWith('/uploads/')) {
        deleteOldImage(imageUrl);
      }
      imageUrl = `/uploads/${req.file.filename}`;
      console.log("✅ New image will be used:", imageUrl);
    } else {
      console.log("ℹ️ Keeping existing image:", imageUrl);
    }
    
    const priceValue = ticket_price || 0;
    
    const query = `UPDATE events 
                   SET name = ?, location = ?, date = ?, time = ?, description = ?, ticket_price = ?, image = ? 
                   WHERE id = ?`;
    
    db.query(query, [name, location, formattedDate, time || null, description || null, priceValue, imageUrl, id], (err) => {
      if (err) {
        console.error("❌ Update error:", err);
        if (req.file) deleteOldImage(`/uploads/${req.file.filename}`);
        return res.status(500).json({ error: "Failed to update event", details: err.message });
      }
      
      console.log("✅ Event updated:", id);
      res.json({ 
        success: true, 
        message: "Event updated successfully", 
        image: imageUrl 
      });
    });
  });
});

// Delete event
router.delete("/events/:id", checkToken, (req, res) => {
  const db = req.app.get('db');
  
  console.log('🔍 Delete event route - db available:', !!db);
  
  if (!db) {
    console.error('❌ Database not available!');
    return res.status(500).json({ error: "Database not available" });
  }
  
  const { id } = req.params;
  console.log(`🗑️ Deleting event ${id}`);
  
  db.query("SELECT image FROM events WHERE id = ?", [id], (err, results) => {
    if (err) {
      console.error("❌ Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    if (results.length === 0) {
      console.error("❌ Event not found:", id);
      return res.status(404).json({ error: "Event not found" });
    }
    
    const imageUrl = results[0].image;
    
    db.query("DELETE FROM events WHERE id = ?", [id], (err) => {
      if (err) {
        console.error("❌ Delete error:", err);
        return res.status(500).json({ error: "Failed to delete", details: err.message });
      }
      
      if (imageUrl && imageUrl.startsWith('/uploads/')) {
        deleteOldImage(imageUrl);
        console.log("🗑️ Image deleted:", imageUrl);
      }
      
      console.log("✅ Event deleted:", id);
      res.json({ success: true, message: "Event deleted successfully" });
    });
  });
});

module.exports = router;