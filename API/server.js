const express = require("express");
const cors = require("cors");
const path = require("path");
const mysql = require("mysql2");

const app = express();

// ==================================================
// STEP 1: Create database connection
// ==================================================
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'charityevents_db'
});

db.connect((err) => {
  if (err) {
    console.error('❌ Database connection failed:', err);
    process.exit(1);
  }
  console.log('✅ Connected to MySQL database');
});

// ==================================================
// STEP 2: Set database in app (BEFORE loading routes!)
// ==================================================
app.set('db', db);

// ==================================================
// STEP 3: Configure middleware
// ==================================================
app.use(cors({
  origin: 'http://localhost:4200',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==================================================
// CRITICAL: Static files MUST come BEFORE routes!
// ==================================================
app.use('/images', express.static(path.join(__dirname, 'images')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

console.log('📁 Serving static files from:');
console.log('   /images  →', path.join(__dirname, 'images'));
console.log('   /uploads →', path.join(__dirname, 'uploads'));

// ==================================================
// STEP 4: Load routes AFTER everything is set up
// ==================================================
const adminRoutes = require("./routes/adminRoutes");
const publicRoutes = require("./routes/publicRoutes");

// ==================================================
// STEP 5: Use routes
// ==================================================
app.use("/api/admin", adminRoutes);
app.use("/api", publicRoutes);

// Test route
app.get("/api/test", (req, res) => {
  const testDb = req.app.get('db');
  if (!testDb) {
    return res.status(500).json({ error: 'Database not available' });
  }
  
  res.json({ 
    message: "Backend is working!", 
    timestamp: new Date(),
    database: 'connected',
    staticPaths: {
      images: path.join(__dirname, 'images'),
      uploads: path.join(__dirname, 'uploads')
    }
  });
});

// 404 handler for debugging
app.use((req, res, next) => {
  console.log('❓ 404 Not Found:', req.method, req.path);
  res.status(404).json({ 
    error: 'Not Found',
    path: req.path,
    method: req.method
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message 
  });
});

// ==================================================
// STEP 6: Start server
// ==================================================
const PORT = 3000;
app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📊 Database: ${db ? 'Connected' : 'NOT connected'}`);
  console.log('='.repeat(50));
  console.log('📡 Available endpoints:');
  console.log('   GET  /api/test');
  console.log('   GET  /api/events');
  console.log('   GET  /api/events/:id');
  console.log('   POST /api/register');
  console.log('   POST /api/admin/login');
  console.log('   GET  /api/admin/registrations');
  console.log('   POST /api/admin/events');
  console.log('   PUT  /api/admin/events/:id');
  console.log('   DELETE /api/admin/events/:id');
  console.log('='.repeat(50));
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down...');
  db.end(() => {
    console.log('✅ Database closed');
    process.exit(0);
  });
});