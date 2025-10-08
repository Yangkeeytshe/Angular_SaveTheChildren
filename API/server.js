const express = require("express");
const mysql = require("mysql");
const cors = require("cors");
const path = require("path");

const app = express();

// CORS configuration for Angular
app.use(cors({
  origin: 'http://localhost:4200',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Serve static files (images)
app.use('/images', express.static(path.join(__dirname, 'images')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MySQL connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "charityevents_db"
});

db.connect(err => {
  if (err) {
    console.error("MySQL connection error:", err);
    return;
  }
  console.log("Connected to MySQL database");
});

// Helper function to calculate event status based on date
function calculateStatus(eventDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const event = new Date(eventDate);
  event.setHours(0, 0, 0, 0);
  
  if (event < today) {
    return 'completed';
  } else if (event.getTime() === today.getTime()) {
    return 'active';
  } else {
    return 'upcoming';
  }
}

// GET all events with auto-calculated status
app.get("/api/events", (req, res) => {
  console.log("📥 GET /api/events - Fetching all events");
  
  db.query("SELECT * FROM events", (err, results) => {
    if (err) {
      console.error("❌ Database error:", err);
      return res.status(500).json({ error: err.message });
    }
    
    // Calculate status for each event
    const eventsWithStatus = results.map(event => ({
      ...event,
      status: calculateStatus(event.date)
    }));
    
    console.log(`✅ Returning ${eventsWithStatus.length} events`);
    res.json(eventsWithStatus);
  });
});

// GET event by ID
app.get("/api/events/:id", (req, res) => {
  const { id } = req.params;
  console.log(`📥 GET /api/events/${id} - Fetching single event`);
  
  db.query("SELECT * FROM events WHERE id = ?", [id], (err, results) => {
    if (err) {
      console.error("❌ Database error:", err);
      return res.status(500).json({ error: err.message });
    }
    
    if (results.length === 0) {
      console.log(`⚠️ Event ${id} not found`);
      return res.status(404).json({ error: "Event not found" });
    }
    
    const event = {
      ...results[0],
      status: calculateStatus(results[0].date)
    };
    
    console.log(`✅ Returning event: ${event.name}`);
    res.json(event);
  });
});

// Test endpoint
app.get("/api/test", (req, res) => {
  res.json({ message: "Backend is working!", timestamp: new Date() });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API endpoint: http://localhost:${PORT}/api/events`);
  console.log(`🧪 Test endpoint: http://localhost:${PORT}/api/test`);
});