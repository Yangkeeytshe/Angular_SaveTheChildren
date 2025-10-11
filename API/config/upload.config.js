const multer = require('multer');
const path = require('path');

// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const name = Date.now() + '-' + file.originalname.replace(/\s/g, '_');
    cb(null, name);
  }
});

const upload = multer({ storage });

function deleteOldImage(filePath) {
  const fs = require('fs');
  fs.unlink(filePath, (err) => {
    if (err) console.error('Failed to delete old image:', err);
  });
}

module.exports = { upload, deleteOldImage };
