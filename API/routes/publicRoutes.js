const express = require("express");
const db = require("../config/db.config");
const router = express.Router();
const host = "http://localhost:3000";

function calculateStatus(eventDate){
  const today = new Date(); today.setHours(0,0,0,0);
  const event = new Date(eventDate); event.setHours(0,0,0,0);
  if(event < today) return 'completed';
  if(event.getTime() === today.getTime()) return 'active';
  return 'upcoming';
}

// GET ALL EVENTS
router.get("/events", (req,res)=>{
  db.query("SELECT * FROM events ORDER BY date", (err, results)=>{
    if(err) return res.status(500).json({ error: err.message });
    const events = results.map(e=>({
      ...e,
      image: host + (e.image || '/images/default.jpg'),
      status: calculateStatus(e.date),
      ticket_price: parseFloat(e.ticket_price || 0)
    }));
    res.json(events);
  });
});

// GET EVENT BY ID
router.get("/events/:id", (req,res)=>{
  const {id} = req.params;
  db.query("SELECT * FROM events WHERE id=?", [id], (err, results)=>{
    if(err) return res.status(500).json({ error: err.message });
    if(results.length===0) return res.status(404).json({ error:"Event not found" });
    const event = {
      ...results[0],
      image: host + (results[0].image || '/images/default.jpg'),
      status: calculateStatus(results[0].date),
      ticket_price: parseFloat(results[0].ticket_price || 0)
    };
    res.json(event);
  });
});

module.exports = router;
