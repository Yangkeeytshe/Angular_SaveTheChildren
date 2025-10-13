const express = require('express');
const router = express.Router();
const db = require('../event_db');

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

// Get event by ID with associated registrations (for public viewing)
router.get('/events/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get event details
    const [eventRows] = await db.query(`SELECT e.*, c.name as category
                                       FROM events e 
                                       LEFT JOIN categories c ON e.category_id = c.id 
                                       WHERE e.id = ? AND e.status != 'suspended'`, [id]);
    
    if (eventRows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    const event = eventRows[0];
    
    // Get associated registrations (public view - limited info)
    const [registrationRows] = await db.query(`SELECT r.id as registration_id, r.user_name, r.registration_date, r.tickets_purchased
                                              FROM registrations r 
                                              WHERE r.event_id = ? 
                                              ORDER BY r.registration_date DESC`, [id]);
    
    // Add registrations to event object
    event.registrations = registrationRows;
    event.total_registrations = registrationRows.length;
    event.total_tickets_sold = registrationRows.reduce((sum, reg) => sum + (reg.tickets_purchased || 0), 0);
    
    res.json(event);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// Search events (for public searching)
router.get('/search', async (req, res) => {
  try {
    const { location, category, status } = req.query;
    let query = `SELECT e.*, c.name as category
                 FROM events e 
                 LEFT JOIN categories c ON e.category_id = c.id 
                 WHERE e.status != 'suspended'`;
    let params = [];

    if (location) {
      query += ' AND e.location LIKE ?';
      params.push(`%${location}%`);
    }

    if (category) {
      query += ' AND c.name = ?';
      params.push(category);
    }
    
    if (status) {
      query += ' AND e.status = ?';
      params.push(status);
    }

    query += ' ORDER BY e.date ASC, e.time ASC';

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error searching events:', error);
    res.status(500).json({ error: 'Failed to search events' });
  }
});

// Get all categories (for public viewing)
router.get('/categories', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories ORDER BY name ASC');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});


// Create new registration (for public registration)
router.post('/registrations', async (req, res) => {
  try {
    const { event_id, user_name, user_email, user_phone, tickets_purchased, registration_date } = req.body;
    
    // Validate required fields
    if (!event_id || !user_name || !user_email || !tickets_purchased) {
      return res.status(400).json({ error: 'Missing required fields: event_id, user_name, user_email, tickets_purchased' });
    }
    
    // Check if event exists and is available
    const [event] = await db.query('SELECT id FROM events WHERE id = ? AND status != "suspended"', [event_id]);
    if (event.length === 0) {
      return res.status(404).json({ error: 'Event not found or not available for registration' });
    }

    // Validate phone number format (optional field)
    if (user_phone) {
      const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
      if (!phoneRegex.test(user_phone.replace(/[\s\-\(\)]/g, ''))) {
        return res.status(400).json({ error: 'Invalid phone number format' });
      }
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(user_email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Validate ticket count
    if (isNaN(parseInt(tickets_purchased)) || parseInt(tickets_purchased) < 1) {
      return res.status(400).json({ error: 'Tickets purchased must be a positive number' });
    }
    
    // Create registration
    const [result] = await db.query(
      `INSERT INTO registrations (event_id, user_name, user_email, user_phone, tickets_purchased, registration_date) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [event_id, user_name, user_email, user_phone || null, tickets_purchased, formatDateForMySQL(registration_date)]
    );
    
    res.status(201).json({ 
      message: 'Registration created successfully', 
      registrationId: result.insertId 
    });
  } catch (error) {
    console.error('Error creating registration:', error);
    
    // Handle duplicate entry error
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ 
        error: 'You have already registered for this event. Each user can only register once per event.' 
      });
    }
    
    res.status(500).json({ error: 'Failed to create registration' });
  }
});

// Get all registrations for an event (for public viewing - limited info)
router.get('/events/:id/registrations', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if event exists
    const [event] = await db.query('SELECT id FROM events WHERE id = ? AND status != "suspended"', [id]);
    if (event.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    const [rows] = await db.query(
      `SELECT r.id as registration_id, r.user_name, r.registration_date, r.tickets_purchased
       FROM registrations r 
       WHERE r.event_id = ? 
       ORDER BY r.registration_date DESC`, 
      [id]
    );
    
    res.json(rows);
  } catch (error) {
    console.error('Error fetching registrations:', error);
    res.status(500).json({ error: 'Failed to fetch registrations' });
  }
});

module.exports = router;
