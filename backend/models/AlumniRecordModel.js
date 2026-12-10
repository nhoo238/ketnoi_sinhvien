
const mongoose = require('mongoose');

const alumniRecordSchema = new mongoose.Schema(
  {
    student_code: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    full_name: {
      type: String,
      required: true,
      trim: true
    },

    major: {
      type: String,
      required: true,
      trim: true
    },

    cohort: {
      type: String,
      required: true,
      trim: true
    },

    is_active: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    collection: 'alumni_records'
  }
);

module.exports = mongoose.model(
  'AlumniRecord',
  alumniRecordSchema
);
