const router = require('express').Router();
const jwt    = require('jsonwebtoken');
const User   = require('../models/User');
const { protect } = require('../middleware/auth');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// ─── POST /api/auth/login ────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password required' });

    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });

    if (!user.isActive)
      return res.status(403).json({ message: 'Account deactivated. Contact admin.' });

    res.json({ token: signToken(user._id), user: user.toJSON() });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── GET /api/auth/me ────────────────────────────────────────────
router.get('/me', protect, async (req, res) => {
  res.json(req.user);
});

// ─── POST /api/auth/change-password ─────────────────────────────
// Rules:
//  - First time (passwordChanged = false): only newPassword needed
//  - After that: currentPassword + newPassword required
router.post('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!newPassword || newPassword.length < 6)
      return res.status(400).json({ message: 'New password must be at least 6 characters' });

    const user = await User.findById(req.user._id);

    // If already changed before, verify current password
    if (user.passwordChanged) {
      if (!currentPassword)
        return res.status(400).json({ message: 'Current password is required' });
      const match = await user.matchPassword(currentPassword);
      if (!match)
        return res.status(401).json({ message: 'Current password is incorrect' });
    }

    user.password        = newPassword; // bcrypt hook hashes it
    user.passwordChanged = true;
    await user.save();

    // Send fresh token so user stays logged in
    res.json({
      message: 'Password changed successfully',
      token:   signToken(user._id),
      user:    user.toJSON(),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/auth/seed ─────────────────────────────────────────
router.post('/seed', async (req, res) => {
  try {
    const existing = await User.findOne({ role: 'admin' });
    if (existing) return res.json({ message: 'Already seeded. Database untouched.' });

    const users = [
      { name: 'Dr. Rajesh Kumar', email: 'admin@college.edu',    password: 'admin123', role: 'admin', passwordChanged: true },
      { name: 'Arjun Mehta',      email: 'trainer1@college.edu', password: 'train123', role: 'trainer', specialty: 'Strength & Conditioning', available: true,  passwordChanged: true },
      { name: 'Priya Sharma',     email: 'trainer2@college.edu', password: 'train456', role: 'trainer', specialty: 'Yoga & Flexibility',        available: false, passwordChanged: true },
      { name: 'Rahul Singh',      email: 'trainer3@college.edu', password: 'train789', role: 'trainer', specialty: 'Cardio & HIIT',              available: true,  passwordChanged: true },
      { name: 'Ananya Patel',     email: 'student1@college.edu', password: 'CS21001',  role: 'member', rollNo: 'CS21001', dept: 'CSE',  year: '3rd Year', phone: '9876543210', plan: 'Standard', passwordChanged: false },
      { name: 'Vikram Nair',      email: 'student2@college.edu', password: 'EC21034',  role: 'member', rollNo: 'EC21034', dept: 'ECE',  year: '2nd Year', phone: '9876543211', plan: 'Premium',  passwordChanged: false },
      { name: 'Sneha Rao',        email: 'student3@college.edu', password: 'ME22012',  role: 'member', rollNo: 'ME22012', dept: 'Mech', year: '2nd Year', phone: '9876543212', plan: 'Basic',    passwordChanged: false },
    ];
    for (const u of users) { const doc = new User(u); await doc.save(); }
    res.json({ message: '✅ Database seeded successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/auth/reseed ───────────────────────────────────────
router.post('/reseed', async (req, res) => {
  try {
    await User.deleteMany({});
    const users = [
      { name: 'Dr. Rajesh Kumar', email: 'admin@college.edu',    password: 'admin123', role: 'admin', passwordChanged: true },
      { name: 'Arjun Mehta',      email: 'trainer1@college.edu', password: 'train123', role: 'trainer', specialty: 'Strength & Conditioning', available: true,  passwordChanged: true },
      { name: 'Priya Sharma',     email: 'trainer2@college.edu', password: 'train456', role: 'trainer', specialty: 'Yoga & Flexibility',        available: false, passwordChanged: true },
      { name: 'Rahul Singh',      email: 'trainer3@college.edu', password: 'train789', role: 'trainer', specialty: 'Cardio & HIIT',              available: true,  passwordChanged: true },
      { name: 'Ananya Patel',     email: 'student1@college.edu', password: 'CS21001',  role: 'member', rollNo: 'CS21001', dept: 'CSE',  year: '3rd Year', phone: '9876543210', plan: 'Standard', passwordChanged: false },
      { name: 'Vikram Nair',      email: 'student2@college.edu', password: 'EC21034',  role: 'member', rollNo: 'EC21034', dept: 'ECE',  year: '2nd Year', phone: '9876543211', plan: 'Premium',  passwordChanged: false },
      { name: 'Sneha Rao',        email: 'student3@college.edu', password: 'ME22012',  role: 'member', rollNo: 'ME22012', dept: 'Mech', year: '2nd Year', phone: '9876543212', plan: 'Basic',    passwordChanged: false },
    ];
    for (const u of users) { const doc = new User(u); await doc.save(); }
    res.json({ message: '✅ Database re-seeded from scratch' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
