const router = require('express').Router();
const User   = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// GET /api/trainers — all trainers (any logged-in user)
router.get('/', protect, async (req, res) => {
  try {
    const trainers = await User.find({ role: 'trainer' }).sort({ name: 1 });
    res.json(trainers);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PATCH /api/trainers/availability — trainer sets own availability
router.patch('/availability', protect, authorize('trainer'), async (req, res) => {
  try {
    const { available } = req.body;
    const trainer = await User.findByIdAndUpdate(
      req.user._id, { available }, { new: true }
    );
    res.json(trainer);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/trainers — admin adds trainer
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { name, email, specialty } = req.body;
    if (!name || !email) return res.status(400).json({ message: 'Name and email required' });
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email taken' });

    const trainer = new User({
  name,
  email,
  specialty,
  password: 'trainer123',
  role: 'trainer',
});

await trainer.save();
    res.status(201).json(trainer);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/trainers/:id
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Trainer removed' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
