const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');
const dotenv   = require('dotenv');

dotenv.config();

const app = express();

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// Routes
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/members',    require('./routes/members'));
app.use('/api/trainers',   require('./routes/trainers'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/schedules',  require('./routes/schedules'));
app.use('/api/admin',      require('./routes/admin'));
app.use('/api/import',     require('./routes/import'));   // NEW

app.get('/', (req, res) => res.json({ message: 'Gymkhana API running 💪' }));

// Global error handler — catches multer wrong-file-type errors too
app.use((err, req, res, next) => {
  res.status(400).json({ message: err.message || 'Something went wrong' });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(process.env.PORT, () =>
      console.log(`🚀 Server on http://localhost:${process.env.PORT}`)
    );
  })
  .catch((err) => { console.error('❌ DB error:', err.message); process.exit(1); });
