const router = require('express').Router();
const multer = require('multer');
const XLSX   = require('xlsx');
const User   = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// Store file in memory — no disk write needed
const upload = multer({
  storage: multer.memoryStorage(),
  limits:  { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter: (req, file, cb) => {
    const allowed = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel',                                           // .xls
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only Excel files (.xlsx or .xls) are allowed'), false);
    }
  },
});

// ─── POST /api/import/students ───────────────────────────────────
// Admin uploads Excel. Each row = one student account.
// Default password = their USN
// Required columns : USN, Name
// Optional columns : Email, Department, Year, Phone
router.post('/students', protect, authorize('admin'), upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    // Parse Excel from buffer
    const workbook  = XLSX.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet     = workbook.Sheets[sheetName];

    // Convert to JSON — empty cells become empty string
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

    if (!rows.length)
      return res.status(400).json({ message: 'Excel sheet is empty or has no data rows' });

    // Normalise column header: "Roll No" -> "rollno", "Department" -> "department"
    const norm = (s) => s.toString().toLowerCase().trim().replace(/[\s_\-]/g, '');

    // Map of normalised header -> our field name
    const colMap = {
      usn:         'rollNo',
      rollno:      'rollNo',
      rollnumber:  'rollNo',
      regno:       'rollNo',
      regnumber:   'rollNo',
      name:        'name',
      fullname:    'name',
      studentname: 'name',
      email:       'email',
      emailid:     'email',
      department:  'dept',
      dept:        'dept',
      branch:      'dept',
      year:        'year',
      yearofstudy: 'year',
      sem:         'year',
      semester:    'year',
      phone:       'phone',
      mobile:      'phone',
      phoneno:     'phone',
      mobileno:    'phone',
      contact:     'phone',
    };

    const results = { added: [], skipped: [], errors: [] };

    for (let i = 0; i < rows.length; i++) {
      const row    = rows[i];
      const rowNum = i + 2; // Excel row number (1 = header, so data starts at 2)
      const mapped = {};

      // Map columns
      for (const [rawKey, val] of Object.entries(row)) {
        const normKey = norm(rawKey);
        const field   = colMap[normKey];
        if (field && val !== '') mapped[field] = String(val).trim();
      }

      const { rollNo, name, dept, year, phone } = mapped;
      let   { email } = mapped;

      // ── Validation ──────────────────────────────────────────────
      if (!rollNo) {
        results.errors.push(`Row ${rowNum}: USN is missing`);
        continue;
      }
      if (!name) {
        results.errors.push(`Row ${rowNum} (${rollNo}): Name is missing`);
        continue;
      }

      // Validate phone if provided
      if (phone && !/^\d{10}$/.test(phone.replace(/\s/g, ''))) {
        results.errors.push(`Row ${rowNum} (${rollNo}): Phone "${phone}" is not a valid 10-digit number`);
        continue;
      }

      // Auto-generate email if not provided: usn@college.edu
      if (!email) email = `${rollNo.toLowerCase()}@college.edu`;

      // Validate email format
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        results.errors.push(`Row ${rowNum} (${rollNo}): Email "${email}" is invalid`);
        continue;
      }

      // ── Duplicate checks ────────────────────────────────────────
      const existsByRoll = await User.findOne({ rollNo });
      if (existsByRoll) {
        results.skipped.push(`${rollNo} — ${name} (USN already registered)`);
        continue;
      }

      const existsByEmail = await User.findOne({ email });
      if (existsByEmail) {
        results.skipped.push(`${rollNo} — ${name} (Email ${email} already taken)`);
        continue;
      }

      // ── Create user ─────────────────────────────────────────────
      // Default password = USN. Pre-save hook bcrypt hashes it.
      const user = new User({
        name,
        email,
        rollNo,
        dept:            dept  || '',
        year:            year  || '',
        phone:           phone || '',
        plan:            'Basic',
        password:        rollNo,   // DEFAULT PASSWORD = USN
        role:            'member',
        passwordChanged: false,    // must change on first login
        isActive:        true,
      });

      await user.save();
      results.added.push({ rollNo, name, email, dept: dept || '—', year: year || '—', phone: phone || '—' });
    }

    res.json({
      message: `Import complete — ${results.added.length} added, ${results.skipped.length} skipped, ${results.errors.length} errors`,
      added:   results.added,
      skipped: results.skipped,
      errors:  results.errors,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── GET /api/import/template ────────────────────────────────────
// Admin downloads a pre-filled sample Excel to use as reference
router.get('/template', protect, authorize('admin'), (req, res) => {
  try {
    const sample = [
      { USN: 'CS21001', Name: 'Rahul Verma',  Email: 'rahul@college.edu',  Department: 'CSE',  Year: '3rd Year', Phone: '9876543210' },
      { USN: 'EC21002', Name: 'Priya Singh',  Email: '',                   Department: 'ECE',  Year: '2nd Year', Phone: '9123456789' },
      { USN: 'ME22003', Name: 'Arjun Nair',   Email: '',                   Department: 'Mech', Year: '1st Year', Phone: ''           },
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(sample);

    // Column widths
    ws['!cols'] = [
      { wch: 12 }, // USN
      { wch: 22 }, // Name
      { wch: 28 }, // Email
      { wch: 14 }, // Department
      { wch: 12 }, // Year
      { wch: 14 }, // Phone
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Disposition', 'attachment; filename="gymkhana_student_template.xlsx"');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
