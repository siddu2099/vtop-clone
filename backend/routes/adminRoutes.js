// routes/adminRoutes.js — Only admins can access these routes
const express  = require('express');
const router   = express.Router();
const User     = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// All routes here require admin role
router.use(protect, authorize('admin'));

// GET /api/admin/users — list all users (excluding passwords)
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/admin/users — admin creates a new student or teacher
// NOTE: No open registration. Only admin can create accounts.
router.post('/users', async (req, res) => {
  const {
    userId, name, email, password, role,
    department, program, semester, section, dateOfBirth,
    phone, bloodGroup, fatherName, address,
    designation, specialization, subjectCodes,
  } = req.body;

  if (!userId || !name || !email || !password || !role)
    return res.status(400).json({ message: 'userId, name, email, password, role are required' });

  if (!['student', 'teacher'].includes(role))
    return res.status(400).json({ message: 'Admin can only create student or teacher accounts' });

  try {
    // Check for duplicate userId or email
    const exists = await User.findOne({ $or: [{ userId }, { email }] });
    if (exists) return res.status(409).json({ message: 'User with this ID or email already exists' });

    const user = await User.create({
      userId, name, email, password, role,
      department, program, semester: semester || 1, section,
      dateOfBirth, phone, bloodGroup, fatherName, address,
      designation, specialization,
      subjectCodes: subjectCodes || [],
    });

    res.status(201).json({
      _id:        user._id,
      userId:     user.userId,
      name:       user.name,
      email:      user.email,
      role:       user.role,
      department: user.department,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/admin/users/:id — remove a user
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot delete admin account' });
    await user.deleteOne();
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
