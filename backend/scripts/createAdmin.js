
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

const User = require('../models/UserModel');

// Đọc file .env trong thư mục backend
dotenv.config({
  path: path.resolve(__dirname, '../.env')
});

async function createAdmin() {
  try {
    const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_FULL_NAME } =
      process.env;

    if (!MONGO_URI) {
      throw new Error('Thiếu MONGO_URI trong file .env');
    }

    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error(
        'Vui lòng khai báo ADMIN_EMAIL và ADMIN_PASSWORD trong file .env'
      );
    }

    if (ADMIN_PASSWORD.length < 12) {
      throw new Error('Mật khẩu Admin phải có ít nhất 12 ký tự.');
    }

    await mongoose.connect(MONGO_URI);
    console.log('Đã kết nối MongoDB.');

    const email = ADMIN_EMAIL.trim().toLowerCase();

    // Kiểm tra tài khoản đã tồn tại hay chưa
    let admin = await User.findOne({ email });

    if (admin) {
      // Nếu tài khoản đã tồn tại, bổ sung quyền Admin
      const currentRoles = admin.roles || [];

      if (!currentRoles.includes('Admin')) {
        admin.roles = [...currentRoles, 'Admin'];
      }

      admin.account_status = 'Active';

      await admin.save();

      console.log('Đã cấp quyền Admin cho tài khoản hiện có.');
    } else {
      // Nếu chưa tồn tại, tạo tài khoản Admin mới
      const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

      admin = await User.create({
        email,
        password_hash: passwordHash,
        full_name: ADMIN_FULL_NAME || 'Quản trị viên',
        roles: ['Admin'],
        account_status: 'Active'
      });

      console.log('Đã tạo tài khoản Admin mới.');
    }

    console.log('Email Admin:', admin.email);
    console.log('Vai trò:', admin.roles.join(', '));
    console.log('Trạng thái:', admin.account_status);
  } catch (error) {
    console.error('Không thể tạo tài khoản Admin:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('Đã đóng kết nối MongoDB.');
  }
}

createAdmin();
