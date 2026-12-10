
const express = require('express');
const cors = require('cors');
const path = require('path');

require('./config/env').validateEnv();

const ketNoiDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const alumniRoutes = require('./routes/alumniRoutes');
const adminRoutes = require('./routes/adminRoutes');
const userRoutes = require('./routes/userRoutes');
const postRoutes = require('./routes/postRoutes');
const commentRoutes = require('./routes/commentRoutes');

const errorMiddleware = require('./middleware/errorMiddleware');

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Chỉ cung cấp công khai thư mục ảnh đại diện.
// Không công khai thư mục CV.
app.use(
  '/uploads/avatars',
  express.static(path.join(__dirname, 'uploads/avatars'))
);

// API.
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/alumni', alumniRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api', commentRoutes);

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API hệ thống kết nối cựu sinh viên đang hoạt động.'
  });
});

// Route không tồn tại.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Không tìm thấy API được yêu cầu.'
  });
});

// Middleware xử lý lỗi phải đặt cuối cùng.
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await ketNoiDB();

    app.listen(PORT, () => {
      console.log(`Server đang chạy tại cổng ${PORT}`);
    });
  } catch (error) {
    console.error('Không thể khởi động Server:', error);
    process.exit(1);
  }
};

startServer();
