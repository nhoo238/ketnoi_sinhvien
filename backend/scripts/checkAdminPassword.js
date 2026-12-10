
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

const User = require('../models/UserModel');

dotenv.config({
  path: path.resolve(__dirname, '../.env')
});

async function checkAdminPassword() {
  try {
    const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    await mongoose.connect(MONGO_URI);

    const email = ADMIN_EMAIL.trim().toLowerCase();

    const admin = await User.findOne({
      email,
      roles: 'Admin'
    }).select('+password_hash');

    if (!admin) {
      console.log('Không tìm thấy tài khoản Admin.');
      return;
    }

    const isMatch = await bcrypt.compare(
      ADMIN_PASSWORD,
      admin.password_hash
    );

    console.log('Email:', admin.email);
    console.log('Mật khẩu trong .env khớp MongoDB:', isMatch);

  } catch (error) {
    console.error('Lỗi kiểm tra:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

checkAdminPassword();
