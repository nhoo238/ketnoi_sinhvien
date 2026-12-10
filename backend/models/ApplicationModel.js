const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job_id: { type: mongoose.Schema.Types.ObjectId, ref: 'JobPosting', required: true },
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cv_url: { type: String, required: true }, // Đường dẫn file CV hoặc nội dung mô tả
  cover_letter: { type: String },
  status: { 
    type: String, 
    enum: ['Submitted', 'Reviewing', 'Accepted', 'Rejected', 'Withdrawn'], 
    default: 'Submitted' 
  }
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);