
const mongoose = require('mongoose');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const AlumniRecord = require('../models/AlumniRecordModel');

const csvPath = path.join(
  __dirname,
  '../database/alumni-data/cuu_SV.csv'
);

// Chuẩn hóa mã sinh viên
const chuanHoaMaSinhVien = (value) => {
  return String(value || '')
    .trim()
    .toUpperCase();
};

// Chuẩn hóa thông tin văn bản
const chuanHoaChuoi = (value) => {
  return String(value || '')
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ');
};

// Chuẩn hóa dữ liệu CSV
const nhapDuLieu = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('Chưa cấu hình MONGO_URI trong file .env');
    }

    if (!fs.existsSync(csvPath)) {
      throw new Error(`Không tìm thấy file CSV: ${csvPath}`);
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log('Đã kết nối MongoDB.');

    const records = [];
    const maSinhVienDaGap = new Set();

    let soDongThieuDuLieu = 0;
    let soDongTrung = 0;

    await new Promise((resolve, reject) => {
      fs.createReadStream(csvPath)
        .pipe(csv({
          mapHeaders: ({ header }) =>
            header.replace(/^\uFEFF/, '').trim()
        }))
        .on('data', (row) => {
          const studentCode = chuanHoaMaSinhVien(
            row.ma_sinh_vien
          );

          const fullName = chuanHoaChuoi(row.ho_ten);
          const major = chuanHoaChuoi(row.nganh_hoc);
          const cohort = chuanHoaChuoi(row.khoa_hoc);

          if (!studentCode || !fullName || !major || !cohort) {
            soDongThieuDuLieu++;
            return;
          }

          if (maSinhVienDaGap.has(studentCode)) {
            soDongTrung++;
            console.warn(
              `Bỏ qua mã sinh viên trùng: ${studentCode}`
            );
            return;
          }

          maSinhVienDaGap.add(studentCode);

          records.push({
            student_code: studentCode,
            full_name: fullName,
            major,
            cohort,
            is_active: true
          });
        })
        .on('end', resolve)
        .on('error', reject);
    });

    if (records.length === 0) {
      throw new Error('Không có bản ghi hợp lệ để nhập.');
    }

    const operations = records.map((record) => ({
      updateOne: {
        filter: {
          student_code: record.student_code
        },
        update: {
          $set: {
            full_name: record.full_name,
            major: record.major,
            cohort: record.cohort
          },
          $setOnInsert: {
            is_active: true
          }
        },
        upsert: true
      }
    }));

    const result = await AlumniRecord.bulkWrite(
      operations,
      { ordered: false }
    );

    console.log('========== KẾT QUẢ NHẬP DỮ LIỆU ==========');
    console.log(`Số dòng hợp lệ: ${records.length}`);
    console.log(`Số bản ghi mới: ${result.upsertedCount}`);
    console.log(`Số bản ghi cập nhật: ${result.modifiedCount}`);
    console.log(`Số dòng thiếu dữ liệu: ${soDongThieuDuLieu}`);
    console.log(`Số dòng trùng mã: ${soDongTrung}`);
    console.log('==========================================');

  } catch (error) {
    console.error('Lỗi nhập dữ liệu:', error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

nhapDuLieu();
