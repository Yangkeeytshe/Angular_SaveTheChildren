const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Path from API to frontend assets
const FRONTEND_ASSETS_PATH = path.join(__dirname, '..', 'frontend', 'src', 'assets', 'uploads');

// Create directory if not exists
if (!fs.existsSync(FRONTEND_ASSETS_PATH)) {
  fs.mkdirSync(FRONTEND_ASSETS_PATH, { recursive: true });
  console.log('✅ Created uploads directory:', FRONTEND_ASSETS_PATH);
} else {
  console.log('📁 Uploads directory:', FRONTEND_ASSETS_PATH);
}

// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, FRONTEND_ASSETS_PATH);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'event-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, GIF and WebP allowed.'));
  }
};

// Create upload middleware
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

// Delete old image helper
const deleteOldImage = (imagePath) => {
  if (imagePath && imagePath.startsWith('/uploads/')) {
    const filename = imagePath.replace('/uploads/', '');
    const fullPath = path.join(FRONTEND_ASSETS_PATH, filename);
    
    if (fs.existsSync(fullPath)) {
      fs.unlink(fullPath, (err) => {
        if (err) console.error('❌ Delete error:', err);
        else console.log('🗑️ Deleted:', filename);
      });
    }
  }
};

module.exports = { upload, deleteOldImage, FRONTEND_ASSETS_PATH };