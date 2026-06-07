const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date:     { type: String, required: true },       // "YYYY-MM-DD"
    checkin:  { type: String, required: true },       // "07:30 AM"
    type:     { type: String, enum: ['member', 'trainer'], required: true },
  },
  { timestamps: true }
);

// Compound index: one check-in per user per day
attendanceSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
