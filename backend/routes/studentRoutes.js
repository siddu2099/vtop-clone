// routes/studentRoutes.js — Students access their own data
const express    = require('express');
const router     = express.Router();
const User       = require('../models/User');
const Attendance = require('../models/Attendance');
const Marks      = require('../models/Marks');
const Timetable  = require('../models/Timetable');
const { protect, authorize } = require('../middleware/auth');

// All routes require student role
router.use(protect, authorize('student'));

// GET /api/student/profile — own profile
router.get('/profile', async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/student/attendance — attendance records for logged-in student
router.get('/attendance', async (req, res) => {
  try {
    const records = await Attendance.find({ studentId: req.user._id });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/student/marks — marks records for logged-in student
router.get('/marks', async (req, res) => {
  try {
    const records = await Marks.find({ studentId: req.user._id });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/student/timetable — weekly timetable for logged-in student
router.get('/timetable', async (req, res) => {
  try {
    const tt = await Timetable.findOne({ studentId: req.user._id });
    res.json(tt || { slots: [] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
