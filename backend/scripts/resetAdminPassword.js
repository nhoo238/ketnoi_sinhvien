
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

const User = require('../models/UserModel');

dotenv.config({
  path: path.resolve(__dirname, '../.env')
});

async function resetAdminPassword() {
  try {
    const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('Thiếu cấu hình trong file .env');
    }

    if (ADMIN_PASSWORD.length < 12) {
      throw new Error('Mật khẩu phải có ít nhất 12 ký tự.');
    }

    await mongoose.connect(MONGO_URI);
    console.log('Đã kết nối MongoDB.');

    const email = ADMIN_EMAIL.trim().toLowerCase();

    const admin = await User.findOne({
      email,
      roles: 'Admin'
    }).select('+password_hash');

    if (!admin) {
      throw new Error('Không tìm thấy tài khoản Admin.');
    }

    admin.password_hash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    admin.account_status = 'Active';

    await admin.save();

    console.log('Đã cập nhật mật khẩu Admin thành công.');
    console.log('Email:', admin.email);
  } catch (error) {
    console.error('Lỗi:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('Đã đóng kết nối MongoDB.');
  }
}

resetAdminPassword();
