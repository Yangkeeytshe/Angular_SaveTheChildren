const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('✅ Created uploads directory');
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    // CONSISTENT naming: event-TIMESTAMP-RANDOM.ext
    const uniqueName = `event-${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    console.log('📸 Generated filename:', uniqueName);
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      console.log('✅ File type accepted:', file.originalname);
      cb(null, true);
    } else {
      console.log('❌ File type rejected:', file.originalname);
      cb(new Error('Only image files are allowed!'));
    }
  }
});

const deleteOldImage = (imagePath) => {
  if (!imagePath || !imagePath.startsWith('/uploads/')) {
    return;
  }
  
  const fullPath = path.join(__dirname, imagePath);
  
  fs.unlink(fullPath, (err) => {
    if (err) {
      console.error('❌ Error deleting image:', err.message);
    } else {
      console.log('✅ Deleted old image:', imagePath);
    }
  });
};

module.exports = { upload, deleteOldImage };