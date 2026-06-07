const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema(
  {
    trainer:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title:    { type: String, required: true },
    day:      { type: String, required: true },
    slot:     { type: String, required: true },
    capacity: { type: Number, default: 15 },
    enrolled: { type: Number, default: 0 },
    enrollments: [
      {
        member: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        enrolledAt: { type: Date, default: Date.now },
      }
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Schedule', scheduleSchema);
