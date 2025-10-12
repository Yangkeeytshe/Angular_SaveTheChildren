const express = require('express');
const router = express.Router();
const db = require('../event_db');

// Helper function to format date for MySQL
function formatDateForMySQL(date) {
  if (!date) return new Date().toISOString().slice(0, 19).replace('T', ' ');
  if (typeof date === 'string') {
    return new Date(date).toISOString().slice(0, 19).replace('T', ' ');
  }
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

// ===== ADMIN EVENT MANAGEMENT =====

// Get all events for admin (including suspended ones)
router.get('/events', async (req, res) => {
  try {
    const { status, category, location } = req.query;
    let query = `SELECT e.*, c.name as category_name 
                 FROM events e 
                 LEFT JOIN categories c ON e.category_id = c.id 
                 WHERE 1=1`;
    const params = [];

    if (status) {
      query += ' AND e.status = ?';
      params.push(status);
    }

    if (category) {
      query += ' AND c.name = ?';
      params.push(category);
    }

    if (location) {
      query += ' AND e.location LIKE ?';
      params.push(`%${location}%`);
    }

    query += ' ORDER BY e.date DESC, e.time DESC';

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching admin events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Get single event for admin
router.get('/events/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [eventRows] = await db.query(`SELECT e.*, c.name as category_name
                                       FROM events e 
                                       LEFT JOIN categories c ON e.category_id = c.id 
                                       WHERE e.id = ?`, [id]);
    
    if (eventRows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    const event = eventRows[0];
    
    // Get associated registrations count
    const [registrationCount] = await db.query(`SELECT COUNT(*) as count FROM registrations WHERE event_id = ?`, [id]);
    event.registrations_count = registrationCount[0].count;
    
    res.json(event);
  } catch (error) {
    console.error('Error fetching admin event:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});



























module.exports = router;
