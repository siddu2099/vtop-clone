// routes/teacherRoutes.js — Teachers manage marks and attendance
const express    = require('express');
const router     = express.Router();
const User       = require('../models/User');
const Attendance = require('../models/Attendance');
const Marks      = require('../models/Marks');
const { protect, authorize } = require('../middleware/auth');

// All routes require teacher role
router.use(protect, authorize('teacher'));

// GET /api/teacher/students — all students
router.get('/students', async (req, res) => {
  try {
    // Return all students so the teacher can add records for any of them.
    const students = await User.find({ role: 'student' }).select('-password');
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/teacher/attendance — all attendance records managed by this teacher
router.get('/attendance', async (req, res) => {
  try {
    const records = await Attendance.find({ teacherId: req.user._id })
      .populate('studentId', 'name userId department section');
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/teacher/attendance — create new attendance record for a student
router.post('/attendance', async (req, res) => {
  const { studentId, subjectCode, subjectName, totalClasses, attendedClasses } = req.body;
  try {
    // Upsert: update if exists, create if not
    const record = await Attendance.findOneAndUpdate(
      { studentId, subjectCode },
      { studentId, subjectCode, subjectName, totalClasses, attendedClasses, teacherId: req.user._id },
      { upsert: true, new: true, runValidators: true }
    );
    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/teacher/attendance/:id — update existing attendance
router.put('/attendance/:id', async (req, res) => {
  try {
    const record = await Attendance.findOneAndUpdate(
      { _id: req.params.id, teacherId: req.user._id },   // ensure teacher owns it
      req.body,
      { new: true }
    );
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/teacher/marks — all marks records managed by this teacher
router.get('/marks', async (req, res) => {
  try {
    const records = await Marks.find({ teacherId: req.user._id })
      .populate('studentId', 'name userId department section');
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/teacher/marks — create/update marks record for a student
router.post('/marks', async (req, res) => {
  const { studentId, subjectCode, subjectName, assessments, finalExam, maxFinal, grade, gradePoint, credits } = req.body;
  try {
    const record = await Marks.findOneAndUpdate(
      { studentId, subjectCode },
      { studentId, subjectCode, subjectName, assessments, finalExam, maxFinal, grade, gradePoint, credits, teacherId: req.user._id },
      { upsert: true, new: true, runValidators: true }
    );
    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/teacher/marks/:id — update existing marks record
router.put('/marks/:id', async (req, res) => {
  try {
    const record = await Marks.findOneAndUpdate(
      { _id: req.params.id, teacherId: req.user._id },
      req.body,
      { new: true }
    );
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/teacher/profile
router.get('/profile', async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
