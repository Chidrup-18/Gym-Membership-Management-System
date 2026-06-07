const router   = require('express').Router();
const Schedule = require('../models/Schedule');
const { protect, authorize } = require('../middleware/auth');

// GET /api/schedules — all schedules (any logged-in user)
router.get('/', protect, async (req, res) => {
  try {
    const schedules = await Schedule.find({})
      .populate('trainer', 'name specialty')
      .sort({ day: 1 });
    res.json(schedules);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/schedules/mine — trainer's own schedules
router.get('/mine', protect, authorize('trainer'), async (req, res) => {
  try {
    const schedules = await Schedule.find({ trainer: req.user._id })
      .sort({ day: 1 });
    res.json(schedules);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/schedules/enrolled/me — member's enrolled schedules
router.get('/enrolled/me', protect, authorize('member'), async (req, res) => {
  try {
    const schedules = await Schedule.find({ 'enrollments.member': req.user._id })
      .populate('trainer', 'name specialty')
      .sort({ day: 1 });
    res.json(schedules);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/schedules — trainer creates session
router.post('/', protect, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const { title, day, slot, capacity } = req.body;
    if (!title || !day || !slot) return res.status(400).json({ message: 'Title, day, slot required' });

    const schedule = await Schedule.create({
      trainer:  req.user.role === 'trainer' ? req.user._id : req.body.trainerId,
      title, day, slot,
      capacity: capacity || 15,
    });
    const populated = await schedule.populate('trainer', 'name specialty');
    res.status(201).json(populated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/schedules/:id/enroll — member enrolls in schedule
router.post('/:id/enroll', protect, authorize('member'), async (req, res) => {
  try {
    const schedule = await Schedule.findById(req.params.id);
    if (!schedule) return res.status(404).json({ message: 'Schedule not found' });
    
    // Check if already enrolled
    if (schedule.enrollments.some(e => e.member.toString() === req.user._id.toString())) {
      return res.status(400).json({ message: 'Already enrolled in this session' });
    }
    
    // Check if session is full
    if (schedule.enrolled >= schedule.capacity) {
      return res.status(400).json({ message: 'Session is full' });
    }
    
    // Add enrollment
    schedule.enrollments.push({ member: req.user._id });
    schedule.enrolled += 1;
    await schedule.save();
    
    const populated = await schedule.populate('trainer', 'name specialty');
    res.json(populated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/schedules/:id/enroll — member unenrolls from schedule
router.delete('/:id/enroll', protect, authorize('member'), async (req, res) => {
  try {
    const schedule = await Schedule.findById(req.params.id);
    if (!schedule) return res.status(404).json({ message: 'Schedule not found' });
    
    // Check if enrolled
    const enrollmentIndex = schedule.enrollments.findIndex(e => e.member.toString() === req.user._id.toString());
    if (enrollmentIndex === -1) {
      return res.status(400).json({ message: 'Not enrolled in this session' });
    }
    
    // Remove enrollment
    schedule.enrollments.splice(enrollmentIndex, 1);
    schedule.enrolled = Math.max(0, schedule.enrolled - 1);
    await schedule.save();
    
    const populated = await schedule.populate('trainer', 'name specialty');
    res.json(populated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PATCH /api/schedules/:id — update session
router.patch('/:id', protect, authorize('trainer', 'admin'), async (req, res) => {
  try {
    const schedule = await Schedule.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('trainer', 'name specialty');
    if (!schedule) return res.status(404).json({ message: 'Schedule not found' });
    res.json(schedule);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/schedules/:id
router.delete('/:id', protect, authorize('trainer', 'admin'), async (req, res) => {
  try {
    await Schedule.findByIdAndDelete(req.params.id);
    res.json({ message: 'Session removed' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
