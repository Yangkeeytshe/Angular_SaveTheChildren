const express = require("express");
const router = express.Router();
const host = "http://localhost:3000";

function calculateStatus(eventDate){
  const today = new Date(); 
  today.setHours(0,0,0,0);
  const event = new Date(eventDate); 
  event.setHours(0,0,0,0);
  if(event < today) return 'completed';
  if(event.getTime() === today.getTime()) return 'active';
  return 'upcoming';
}

// Helper function to format image URL
function formatImageUrl(imagePath) {
  if (!imagePath) {
    return host + '/images/default.jpg';
  }
  
  // If it already starts with http, return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  
  // If it doesn't start with /, add it
  const path = imagePath.startsWith('/') ? imagePath : '/' + imagePath;
  
  return host + path;
}

// GET ALL EVENTS
router.get("/events", (req, res) => {
  const db = req.app.get('db');
  
  if (!db) {
    console.error('❌ Database not available');
    return res.status(500).json({ error: "Database not available" });
  }
  
  console.log("📋 Fetching all events");
  
  db.query("SELECT * FROM events ORDER BY date", (err, results) => {
    if (err) {
      console.error("❌ Database error:", err);
      return res.status(500).json({ error: err.message });
    }
    
    console.log(`✅ Found ${results.length} events`);
    
    const events = results.map(e => {
      const formattedEvent = {
        ...e,
        image: formatImageUrl(e.image),
        status: calculateStatus(e.date),
        ticket_price: parseFloat(e.ticket_price || 0)
      };
      
      console.log(`📸 Event ${e.id}: ${e.name} - Price: $${formattedEvent.ticket_price}`);
      
      return formattedEvent;
    });
    
    res.json(events);
  });
});

// GET EVENT BY ID
router.get("/events/:id", (req, res) => {
  const db = req.app.get('db');
  
  if (!db) {
    console.error('❌ Database not available');
    return res.status(500).json({ error: "Database not available" });
  }
  
  const { id } = req.params;
  console.log(`📋 Fetching event ${id}`);
  
  db.query("SELECT * FROM events WHERE id=?", [id], (err, results) => {
    if (err) {
      console.error("❌ Database error:", err);
      return res.status(500).json({ error: err.message });
    }
    
    if (results.length === 0) {
      console.log(`❌ Event ${id} not found`);
      return res.status(404).json({ error: "Event not found" });
    }
    
    const event = {
      ...results[0],
      image: formatImageUrl(results[0].image),
      status: calculateStatus(results[0].date),
      ticket_price: parseFloat(results[0].ticket_price || 0)
    };
    
    console.log(`✅ Event ${id} found - Price: $${event.ticket_price}`);
    
    res.json(event);
  });
});

// REGISTER FOR EVENT
router.post("/register", (req, res) => {
  const db = req.app.get('db');
  
  if (!db) {
    console.error('❌ Database not available');
    return res.status(500).json({ error: "Database not available" });
  }
  
  const { name, email, event_id, donation } = req.body;
  
  console.log("📝 New registration attempt:", { name, email, event_id, donation });
  
  // Validate required fields
  if (!name || !email || !event_id) {
    console.error("❌ Missing required fields");
    return res.status(400).json({ 
      success: false,
      error: "Missing required fields: name, email, event_id" 
    });
  }
  
  // First, get the event to find its ticket price
  db.query("SELECT ticket_price FROM events WHERE id = ?", [event_id], (err, results) => {
    if (err) {
      console.error("❌ Database error checking event:", err);
      return res.status(500).json({ 
        success: false,
        error: "Database error", 
        details: err.message 
      });
    }
    
    if (results.length === 0) {
      console.error("❌ Event not found:", event_id);
      return res.status(404).json({ 
        success: false,
        error: "Event not found" 
      });
    }
    
    const ticketPrice = parseFloat(results[0].ticket_price || 0);
    const donationAmount = parseFloat(donation || 0);
    const totalAmount = ticketPrice + donationAmount;
    
    console.log("💰 Pricing:", { ticketPrice, donationAmount, totalAmount });
    
    // Insert registration
    const query = `INSERT INTO registrations 
                   (name, email, event_id, ticket_price, donation, total_amount) 
                   VALUES (?, ?, ?, ?, ?, ?)`;
    
    db.query(query, [name, email, event_id, ticketPrice, donationAmount, totalAmount], (err, result) => {
      if (err) {
        console.error("❌ Registration error:", err);
        return res.status(500).json({ 
          success: false,
          error: "Failed to register", 
          details: err.message 
        });
      }
      
      console.log("✅ Registration successful, ID:", result.insertId);
      res.json({ 
        success: true, 
        id: result.insertId,
        message: "Registration successful! Thank you for registering." 
      });
    });
  });
});

module.exports = router;