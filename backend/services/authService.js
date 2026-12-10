
const bcrypt = require('bcryptjs');
const User = require('../models/UserModel');
const generateToken = require('../utils/generateToken');

const normalizeEmail = (email) => {
  return String(email || '').trim().toLowerCase();
};

const hashPassword = async (password) => {
  if (typeof password !== 'string' || password.length < 8) {
    throw new Error('Mật khẩu phải có ít nhất 8 ký tự.');
  }

  return bcrypt.hash(password, 12);
};

const comparePassword = async (password, passwordHash) => {
  return bcrypt.compare(password, passwordHash);
};

const findUserByEmail = async (email) => {
  return User.findOne({
    email: normalizeEmail(email)
  }).select('+password_hash');
};

const createAccessToken = (userId) => {
  return generateToken(userId);
};

module.exports = {
  normalizeEmail,
  hashPassword,
  comparePassword,
  findUserByEmail,
  createAccessToken
};
