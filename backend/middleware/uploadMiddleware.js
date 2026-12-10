
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadRoot = path.join(__dirname, '../uploads');

const avatarDir = path.join(uploadRoot, 'avatars');
const cvDir = path.join(uploadRoot, 'cvs');

[avatarDir, cvDir].forEach((dir) => {
  fs.mkdirSync(dir, { recursive: true });
});

const taoTenFile = (file) => {
  const ext = path.extname(file.originalname).toLowerCase();

  return `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
};

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, avatarDir),
  filename: (req, file, cb) => cb(null, taoTenFile(file))
});

const cvStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, cvDir),
  filename: (req, file, cb) => cb(null, taoTenFile(file))
});

const avatarFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];

  if (!allowed.includes(file.mimetype)) {
    const error = new Error('Ảnh đại diện chỉ hỗ trợ JPG, PNG hoặc WEBP.');
    error.statusCode = 400;
    return cb(error);
  }

  cb(null, true);
};

const cvFilter = (req, file, cb) => {
  const allowed = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  if (!allowed.includes(file.mimetype)) {
    return cb(new Error('CV chỉ hỗ trợ định dạng PDF, DOC hoặc DOCX.'));
  }

  cb(null, true);
};

const uploadAvatar = multer({
  storage: avatarStorage,
  fileFilter: avatarFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1
  }
});

const uploadCV = multer({
  storage: cvStorage,
  fileFilter: cvFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  }
});

module.exports = {
  uploadAvatar,
  uploadCV
};
