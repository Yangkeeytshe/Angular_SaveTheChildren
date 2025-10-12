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

// Create new event (Save functionality)
router.post('/events', async (req, res) => {
  try {
    const { 
      name, 
      description, 
      date, 
      time, 
      location, 
      category_id, 
      ticket_price, 
      goal_amount, 
      status 
    } = req.body;
    
    // Validation
    if (!name || !date || !time || !location) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, date, time, location' 
      });
    }

    // Validate date format
    const eventDate = new Date(date);
    if (isNaN(eventDate.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' });
    }

    // Validate time format (HH:MM)
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(time)) {
      return res.status(400).json({ error: 'Invalid time format. Use HH:MM format' });
    }

    // Validate ticket price and goal amount
    if (ticket_price && (isNaN(parseFloat(ticket_price)) || parseFloat(ticket_price) < 0)) {
      return res.status(400).json({ error: 'Ticket price must be a positive number' });
    }

    if (goal_amount && (isNaN(parseFloat(goal_amount)) || parseFloat(goal_amount) < 0)) {
      return res.status(400).json({ error: 'Goal amount must be a positive number' });
    }
    
    const [result] = await db.query(
      `INSERT INTO events (name, description, date, time, location, category_id, ticket_price, goal_amount, raised_amount, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
      [
        name, 
        description, 
        formatDateForMySQL(date), 
        time, 
        location, 
        category_id, 
        ticket_price || 0, 
        goal_amount || 0, 
        status || 'active'
      ]
    );
    
    res.status(201).json({ 
      message: 'Event created successfully', 
      eventId: result.insertId,
      event: {
        id: result.insertId,
        name,
        description,
        date,
        time,
        location,
        category_id,
        ticket_price: ticket_price || 0,
        goal_amount: goal_amount || 0,
        status: status || 'active'
      }
    });
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// Update existing event (Save functionality)
router.put('/events/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      name, 
      description, 
      date, 
      time, 
      location, 
      category_id, 
      ticket_price, 
      goal_amount, 
      status 
    } = req.body;
    
    // Check if event exists
    const [existingEvent] = await db.query('SELECT id FROM events WHERE id = ?', [id]);
    if (existingEvent.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Validation
    if (!name || !date || !time || !location) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, date, time, location' 
      });
    }

    // Validate date format
    const eventDate = new Date(date);
    if (isNaN(eventDate.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' });
    }

    // Validate time format (HH:MM)
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(time)) {
      return res.status(400).json({ error: 'Invalid time format. Use HH:MM format' });
    }

    // Validate ticket price and goal amount
    if (ticket_price && (isNaN(parseFloat(ticket_price)) || parseFloat(ticket_price) < 0)) {
      return res.status(400).json({ error: 'Ticket price must be a positive number' });
    }

    if (goal_amount && (isNaN(parseFloat(goal_amount)) || parseFloat(goal_amount) < 0)) {
      return res.status(400).json({ error: 'Goal amount must be a positive number' });
    }
    
    // Update event
    await db.query(
      `UPDATE events SET name = ?, description = ?, date = ?, time = ?, location = ?, 
       category_id = ?, ticket_price = ?, goal_amount = ?, status = ? WHERE id = ?`,
      [name, description, formatDateForMySQL(date), time, location, category_id, ticket_price, goal_amount, status, id]
    );
    
    res.json({ 
      message: 'Event updated successfully',
      event: {
        id: parseInt(id),
        name,
        description,
        date,
        time,
        location,
        category_id,
        ticket_price,
        goal_amount,
        status
      }
    });
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// Delete event (with registration check)
router.delete('/events/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if event exists
    const [existingEvent] = await db.query('SELECT id, name FROM events WHERE id = ?', [id]);
    if (existingEvent.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    // Check if event has any registrations
    const [registrations] = await db.query('SELECT COUNT(*) as count FROM registrations WHERE event_id = ?', [id]);
    const registrationCount = registrations[0].count;
    
    if (registrationCount > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete event with existing registrations',
        message: `This event has ${registrationCount} registration(s). Please remove all registrations before deleting the event.`,
        registrationsCount: registrationCount,
        eventName: existingEvent[0].name
      });
    }
    
    // Delete event
    await db.query('DELETE FROM events WHERE id = ?', [id]);
    
    res.json({ 
      message: 'Event deleted successfully',
      deletedEvent: {
        id: parseInt(id),
        name: existingEvent[0].name
      }
    });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

// ===== ADMIN REGISTRATION MANAGEMENT =====

// Get all registrations for admin
router.get('/registrations', async (req, res) => {
  try {
    const { event_id, status } = req.query;
    let query = `SELECT r.*, r.user_phone, e.name as event_name, e.date as event_date, e.location as event_location
                 FROM registrations r 
                 LEFT JOIN events e ON r.event_id = e.id 
                 WHERE 1=1`;
    const params = [];

    if (event_id) {
      query += ' AND r.event_id = ?';
      params.push(event_id);
    }

    if (status) {
      query += ' AND e.status = ?';
      params.push(status);
    }

    query += ' ORDER BY r.registration_date DESC';

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching admin registrations:', error);
    res.status(500).json({ error: 'Failed to fetch registrations' });
  }
});

// Get single registration for admin
router.get('/registrations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [rows] = await db.query(
      `SELECT r.*, r.user_phone, e.name as event_name, e.date as event_date, e.location as event_location
       FROM registrations r 
       LEFT JOIN events e ON r.event_id = e.id 
       WHERE r.id = ?`, 
      [id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Registration not found' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching admin registration:', error);
    res.status(500).json({ error: 'Failed to fetch registration' });
  }
});

// Update registration
router.put('/registrations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { user_name, user_email, user_phone, tickets_purchased } = req.body;
    
    // Check if registration exists
    const [existingReg] = await db.query('SELECT id FROM registrations WHERE id = ?', [id]);
    if (existingReg.length === 0) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    // Validation
    if (!user_name || !user_email || !tickets_purchased) {
      return res.status(400).json({ 
        error: 'Missing required fields: user_name, user_email, tickets_purchased' 
      });
    }

    if (isNaN(parseInt(tickets_purchased)) || parseInt(tickets_purchased) < 1) {
      return res.status(400).json({ error: 'Tickets purchased must be a positive number' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(user_email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Validate phone number format (optional field)
    if (user_phone) {
      const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
      if (!phoneRegex.test(user_phone.replace(/[\s\-\(\)]/g, ''))) {
        return res.status(400).json({ error: 'Invalid phone number format' });
      }
    }
    
    // Update registration
    await db.query(
      `UPDATE registrations SET user_name = ?, user_email = ?, user_phone = ?, tickets_purchased = ? WHERE id = ?`,
      [user_name, user_email, user_phone || null, tickets_purchased, id]
    );
    
    res.json({ message: 'Registration updated successfully' });
  } catch (error) {
    console.error('Error updating registration:', error);
    res.status(500).json({ error: 'Failed to update registration' });
  }
});

// Delete registration
router.delete('/registrations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if registration exists
    const [existingReg] = await db.query('SELECT id, user_name, event_id FROM registrations WHERE id = ?', [id]);
    if (existingReg.length === 0) {
      return res.status(404).json({ error: 'Registration not found' });
    }
    
    // Delete registration
    await db.query('DELETE FROM registrations WHERE id = ?', [id]);
    
    res.json({ 
      message: 'Registration deleted successfully',
      deletedRegistration: {
        id: parseInt(id),
        user_name: existingReg[0].user_name,
        event_id: existingReg[0].event_id
      }
    });
  } catch (error) {
    console.error('Error deleting registration:', error);
    res.status(500).json({ error: 'Failed to delete registration' });
  }
});

// ===== ADMIN CATEGORY MANAGEMENT =====

// Get all categories for admin
router.get('/categories', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories ORDER BY name ASC');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching admin categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// Create new category
router.post('/categories', async (req, res) => {
  try {
    const { name, description } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Category name is required' });
    }

    // Check if category already exists
    const [existingCategory] = await db.query('SELECT id FROM categories WHERE name = ?', [name]);
    if (existingCategory.length > 0) {
      return res.status(400).json({ error: 'Category with this name already exists' });
    }
    
    const [result] = await db.query(
      `INSERT INTO categories (name, description) VALUES (?, ?)`,
      [name, description || null]
    );
    
    res.status(201).json({ 
      message: 'Category created successfully', 
      categoryId: result.insertId 
    });
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

// Update category
router.put('/categories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    
    // Check if category exists
    const [existingCategory] = await db.query('SELECT id FROM categories WHERE id = ?', [id]);
    if (existingCategory.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }

    if (!name) {
      return res.status(400).json({ error: 'Category name is required' });
    }

    // Check if another category with same name exists
    const [duplicateCategory] = await db.query('SELECT id FROM categories WHERE name = ? AND id != ?', [name, id]);
    if (duplicateCategory.length > 0) {
      return res.status(400).json({ error: 'Category with this name already exists' });
    }
    
    await db.query(
      `UPDATE categories SET name = ?, description = ? WHERE id = ?`,
      [name, description, id]
    );
    
    res.json({ message: 'Category updated successfully' });
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({ error: 'Failed to update category' });
  }
});

// Delete category (check if used by events)
router.delete('/categories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if category exists
    const [existingCategory] = await db.query('SELECT id, name FROM categories WHERE id = ?', [id]);
    if (existingCategory.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    // Check if category is used by any events
    const [eventsUsingCategory] = await db.query('SELECT COUNT(*) as count FROM events WHERE category_id = ?', [id]);
    const eventCount = eventsUsingCategory[0].count;
    
    if (eventCount > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete category that is used by events',
        message: `This category is used by ${eventCount} event(s). Please reassign or delete those events first.`,
        eventsCount: eventCount,
        categoryName: existingCategory[0].name
      });
    }
    
    // Delete category
    await db.query('DELETE FROM categories WHERE id = ?', [id]);
    
    res.json({ 
      message: 'Category deleted successfully',
      deletedCategory: {
        id: parseInt(id),
        name: existingCategory[0].name
      }
    });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

// ===== ADMIN DASHBOARD STATISTICS =====

// Get admin dashboard statistics
router.get('/dashboard/stats', async (req, res) => {
  try {
    // Get total events count
    const [totalEvents] = await db.query('SELECT COUNT(*) as count FROM events');
    
    // Get active events count
    const [activeEvents] = await db.query('SELECT COUNT(*) as count FROM events WHERE status = "active"');
    
    // Get total registrations count
    const [totalRegistrations] = await db.query('SELECT COUNT(*) as count FROM registrations');
    
    // Get total revenue (sum of all ticket sales)
    const [totalRevenue] = await db.query(`
      SELECT SUM(r.tickets_purchased * e.ticket_price) as total 
      FROM registrations r 
      JOIN events e ON r.event_id = e.id
    `);
    
    // Get events by status
    const [eventsByStatus] = await db.query(`
      SELECT status, COUNT(*) as count 
      FROM events 
      GROUP BY status
    `);
    
    // Get recent registrations (last 10)
    const [recentRegistrations] = await db.query(`
      SELECT r.*, r.user_phone, e.name as event_name 
      FROM registrations r 
      JOIN events e ON r.event_id = e.id 
      ORDER BY r.registration_date DESC 
      LIMIT 10
    `);
    
    res.json({
      totalEvents: totalEvents[0].count,
      activeEvents: activeEvents[0].count,
      totalRegistrations: totalRegistrations[0].count,
      totalRevenue: totalRevenue[0].total || 0,
      eventsByStatus,
      recentRegistrations
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
});

module.exports = router;
