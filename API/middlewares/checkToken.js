const jwt = require("jsonwebtoken");
const SECRET_KEY = "my-secret-key-123";

function checkToken(req, res, next) {
  const token = req.headers['authorization'];
  if (!token) {
    console.log('❌ No token provided');
    return res.status(403).json({ error: "No token" });
  }

  const actualToken = token.startsWith('Bearer ') ? token.slice(7) : token;

  jwt.verify(actualToken, SECRET_KEY, (err, decoded) => {
    if (err) {
      console.log('❌ Invalid token');
      return res.status(401).json({ error: "Invalid token" });
    }
    req.adminId = decoded.id;
    req.adminEmail = decoded.email;
    next();
  });
}

module.exports = checkToken;
