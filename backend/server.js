// server.js — Express entry point
require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const mongoose   = require('mongoose');
const User       = require('./models/User');

const app = express();

// ── Middleware ─────────────────────────────────────────────────────────────
app.use(cors({ origin: '*' }));          // Allow all origins in dev
app.use(express.json());                 // Parse JSON request bodies

// ── Routes ─────────────────────────────────────────────────────────────────
app.use('/api/auth',    require('./routes/authRoutes'));
app.use('/api/admin',   require('./routes/adminRoutes'));
app.use('/api/student', require('./routes/studentRoutes'));
app.use('/api/teacher', require('./routes/teacherRoutes'));

// Health check
app.get('/', (req, res) => res.json({ message: 'VTOP API is running' }));

// ── Database + Default Admin Initialization ─────────────────────────────────
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected');
    await initDefaults();  // Create default accounts if not exists
  } catch (err) {
    console.error('❌ DB Connection Error:', err.message);
    process.exit(1);
  }
};

// Create the default accounts on startup (idempotent)
const initDefaults = async () => {
  // Admin
  const adminExists = await User.findOne({ role: 'admin' });
  if (!adminExists) {
    await User.create({
      userId:   process.env.ADMIN_EMAIL || 'admin@vitap.ac.in',
      name:     'VTOP Administrator',
      email:    process.env.ADMIN_EMAIL || 'admin@vitap.ac.in',
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
      role:     'admin',
    });
    console.log('🔑 Default admin created: admin@vitap.ac.in / Admin@123');
  } else {
    console.log('🔑 Admin account already exists');
  }

  // Teacher
  const teacherExists = await User.findOne({ userId: 'EMP001' });
  if (!teacherExists) {
    await User.create({
      userId:   'EMP001',
      name:     'Demo Teacher',
      email:    'teacher@vitap.ac.in',
      password: 'Teacher@123',
      role:     'teacher',
      department: 'Computer Science & Engineering',
      designation: 'Professor'
    });
    console.log('🔑 Default teacher created: EMP001 / Teacher@123');
  } else {
    console.log('🔑 Teacher account already exists');
  }

  // Student
  const studentExists = await User.findOne({ userId: '21BCE1234' });
  if (!studentExists) {
    await User.create({
      userId:   '21BCE1234',
      name:     'Demo Student',
      email:    'student@vitap.ac.in',
      password: 'Student@123',
      role:     'student',
      department: 'Computer Science & Engineering',
      program: 'B.Tech',
      semester: 1,
      section: 'CS-A'
    });
    console.log('🔑 Default student created: 21BCE1234 / Student@123');
  } else {
    console.log('🔑 Student account already exists');
  }
};

// ── Start Server ────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
});
