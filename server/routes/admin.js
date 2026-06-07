const router     = require('express').Router();
const User       = require('../models/User');
const Attendance = require('../models/Attendance');
const Schedule   = require('../models/Schedule');
const { protect, authorize } = require('../middleware/auth');

// GET /api/admin/dashboard — all stats in one call
router.get('/dashboard', protect, authorize('admin'), async (req, res) => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];

    const [
      totalMembers,
      totalTrainers,
      totalAttendance,
      todayAttendance,
      totalSchedules,
      planBreakdown,
    ] = await Promise.all([
      User.countDocuments({ role: 'member' }),
      User.countDocuments({ role: 'trainer' }),
      Attendance.countDocuments(),
      Attendance.countDocuments({ date: todayStr }),
      Schedule.countDocuments(),
      User.aggregate([
        { $match: { role: 'member' } },
        { $group: { _id: '$plan', count: { $sum: 1 } } },
      ]),
    ]);

    // Last 7 days attendance
    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const count = await Attendance.countDocuments({ date: dateStr });
      last7.push({ date: dateStr, count });
    }

    res.json({
      totalMembers,
      totalTrainers,
      totalAttendance,
      todayAttendance,
      totalSchedules,
      planBreakdown,
      last7DaysAttendance: last7,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
