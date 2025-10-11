const jwt = require('jsonwebtoken');

// Secret key for signing tokens
const SECRET_KEY = "my-secret-key-123";

// Middleware to verify token
function checkToken(req, res, next) {
  const token = req.headers['authorization']; // Expecting "Bearer <token>"

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  try {
    // Remove "Bearer " prefix if present and verify token
    const decoded = jwt.verify(token.replace("Bearer ", ""), SECRET_KEY);
    req.admin = decoded; // Attach decoded admin info to request
    next(); // Proceed to the next middleware
  } catch (error) {
    console.error("❌ Invalid token:", error.message);
    res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

module.exports = { checkToken, SECRET_KEY };
