const router   = require('express').Router();
const Attendance = require('../models/Attendance');
const Schedule   = require('../models/Schedule');
const User      = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const todayStr = () => new Date().toISOString().split('T')[0];
const timeStr  = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

const isTrainerAssignedMember = async (trainerId, memberId) => {
  return await Schedule.exists({ trainer: trainerId, 'enrollments.member': memberId });
};

// POST /api/attendance/checkin — trainer or admin checks in for themselves
router.post('/checkin', protect, async (req, res) => {
  try {
    if (req.user.role === 'member') {
      return res.status(403).json({ message: 'Members cannot self-check in. Your trainer must mark attendance.' });
    }

    const date = todayStr();
    const existing = await Attendance.findOne({ user: req.user._id, date });
    if (existing) return res.status(409).json({ message: `Already checked in at ${existing.checkin}` });

    const record = await Attendance.create({
      user:    req.user._id,
      date,
      checkin: timeStr(),
      type:    'trainer',
    });
    const populated = await record.populate('user', 'name email rollNo role');
    res.status(201).json(populated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/attendance/checkin/member/:memberId — trainer marks member attendance
router.post('/checkin/member/:memberId', protect, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const memberId = req.params.memberId;
    const member = await User.findById(memberId);
    if (!member || member.role !== 'member') {
      return res.status(404).json({ message: 'Member not found' });
    }

    if (req.user.role === 'trainer') {
      const allowed = await isTrainerAssignedMember(req.user._id, memberId);
      if (!allowed) {
        return res.status(403).json({ message: 'You can only mark attendance for your assigned members.' });
      }
    }

    const date = todayStr();
    const existing = await Attendance.findOne({ user: memberId, date });
    if (existing) return res.status(409).json({ message: `Already checked in at ${existing.checkin}` });

    const record = await Attendance.create({
      user:    memberId,
      date,
      checkin: timeStr(),
      type:    'member',
    });
    const populated = await record.populate('user', 'name email rollNo role');
    res.status(201).json(populated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/attendance/me — own history
router.get('/me', protect, async (req, res) => {
  try {
    const records = await Attendance.find({ user: req.user._id })
      .sort({ date: -1 })
      .populate('user', 'name email');
    res.json(records);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/attendance/assigned-members — trainer's enrolled members
router.get('/assigned-members', protect, authorize('trainer'), async (req, res) => {
  try {
    const schedules = await Schedule.find({ trainer: req.user._id }).populate('enrollments.member', 'name email rollNo dept year');
    const membersMap = new Map();

    schedules.forEach(schedule => {
      schedule.enrollments.forEach(enrollment => {
        if (enrollment.member) {
          membersMap.set(enrollment.member._id.toString(), enrollment.member);
        }
      });
    });

    res.json(Array.from(membersMap.values()));
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/attendance/today — admin: today's check-ins
router.get('/today', protect, authorize('admin', 'trainer'), async (req, res) => {
  try {
    const records = await Attendance.find({ date: todayStr() })
      .populate('user', 'name email role rollNo dept');
    res.json(records);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/attendance/all — admin: full log
router.get('/all', protect, authorize('admin'), async (req, res) => {
  try {
    const records = await Attendance.find({})
      .sort({ date: -1, createdAt: -1 })
      .populate('user', 'name email role rollNo dept');
    res.json(records);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/attendance/stats — admin stats
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const total   = await Attendance.countDocuments();
    const today   = await Attendance.countDocuments({ date: todayStr() });
    const members = await Attendance.countDocuments({ type: 'member' });
    const trainers= await Attendance.countDocuments({ type: 'trainer' });
    res.json({ total, today, members, trainers });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
