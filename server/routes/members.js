const router = require('express').Router();
const User   = require('../models/User');
const Schedule = require('../models/Schedule');
const { protect, authorize } = require('../middleware/auth');

// GET /api/members — admin sees all members; trainer sees only their registered members
router.get('/', protect, authorize('admin', 'trainer'), async (req, res) => {
  try {
    if (req.user.role === 'trainer') {
      const memberIds = await Schedule.distinct('enrollments.member', { trainer: req.user._id });
      const members = await User.find({ role: 'member', _id: { $in: memberIds } }).sort({ createdAt: -1 });
      return res.json(members);
    }

    const members = await User.find({ role: 'member' }).sort({ createdAt: -1 });
    res.json(members);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/members — admin adds a member
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { name, email, rollNo, dept, year, plan } = req.body;
    if (!name || !email) return res.status(400).json({ message: 'Name and email required' });
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already registered' });

    const member = new User({
      name, email, rollNo, dept, year,
      plan: plan || 'Basic',
      password: rollNo,
      role: 'member',
      passwordChanged: false,
    });
    await member.save();
    res.status(201).json(member);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// BUG FIX #6: /validate/:identifier MUST come BEFORE /:id routes.
// Express matches routes top-to-bottom. If /:id is first, the word "validate"
// gets matched as an ID and crashes with a CastError.
router.get('/validate/:identifier', protect, authorize('admin', 'trainer'), async (req, res) => {
  try {
    const id = req.params.identifier;
    const member = await User.findOne({
      role: 'member',
      $or: [
        { rollNo: id },
        ...(id.match(/^[a-f\d]{24}$/i) ? [{ _id: id }] : []),
      ],
    });
    if (!member) return res.status(404).json({ message: 'Member not found' });
    res.json(member);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PATCH /api/members/:id/plan
router.patch('/:id/plan', protect, authorize('admin'), async (req, res) => {
  try {
    const { plan } = req.body;
    const member = await User.findByIdAndUpdate(req.params.id, { plan }, { new: true });
    if (!member) return res.status(404).json({ message: 'Member not found' });
    res.json(member);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PATCH /api/members/:id/status
router.patch('/:id/status', protect, authorize('admin'), async (req, res) => {
  try {
    const { isActive } = req.body;
    const member = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true });
    if (!member) return res.status(404).json({ message: 'Member not found' });
    res.json(member);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/members/:id
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Member removed' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
