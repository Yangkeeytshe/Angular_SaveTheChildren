const express = require('express');
const router = express.Router();
const db = require('../event_db');

// Helper function to format date for MySQL
function formatDateForMySQL(date) {
  if (!date) return new Date().toISOString().slice(0, 19).replace('T', ' ');
  if (typeof date === 'string') {
    // If it's an ISO string, convert it
    return new Date(date).toISOString().slice(0, 19).replace('T', ' ');
  }
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

router.get('/', (req, res) => {
  res.json({ message: 'Client API is working!' });
});

// ===== CLIENT-SIDE EVENT ENDPOINTS =====

// Get all events with optional filtering (for public viewing)
router.get('/events', async (req, res) => {
  try {
    const { date, location, category, status } = req.query;
    let query = `SELECT e.*, c.name as category 
                 FROM events e 
                 LEFT JOIN categories c ON e.category_id = c.id 
                 WHERE e.status != 'suspended'`;
    const params = [];

    if (date) {
      query += ' AND DATE(e.date) = ?';
      params.push(date);
    }

    if (location) {
      query += ' AND e.location LIKE ?';
      params.push(`%${location}%`);
    }

    if (category) {
      query += ' AND c.name = ?';
      params.push(category);
    }

    // Add status filtering based on date and time
    if (status) {
      const currentDateTime = new Date();
      const currentDate = currentDateTime.toISOString().split('T')[0];
      const currentTime = currentDateTime.toTimeString().split(' ')[0];
      
      switch (status.toLowerCase()) {
        case 'upcoming':
          query += ' AND (e.date > ? OR (e.date = ? AND e.time > ?))';
          params.push(currentDate, currentDate, currentTime);
          break;
        case 'past':
          query += ' AND (e.date < ? OR (e.date = ? AND e.time < ?))';
          params.push(currentDate, currentDate, currentTime);
          break;
        case 'current':
          query += ' AND e.date = ? AND e.time <= ?';
          params.push(currentDate, currentTime);
          break;
      }
    }

    query += ' ORDER BY e.date ASC, e.time ASC';

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});


module.exports = router;
