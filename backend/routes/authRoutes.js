// routes/authRoutes.js
const express = require('express');
const router  = express.Router();
const jwt     = require('jsonwebtoken');
const User    = require('../models/User');

// Helper: sign a JWT token valid for 7 days
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/login — single login endpoint for all roles
router.post('/login', async (req, res) => {
  const { userId, password } = req.body;

  if (!userId || !password)
    return res.status(400).json({ message: 'Please provide userId and password' });

  try {
    // Find by userId (case-insensitive) or email
    const user = await User.findOne({
      $or: [
        { userId: new RegExp(`^${userId.trim()}$`, 'i') },
        { email: userId.trim().toLowerCase() }
      ]
    });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    // Return user info + token (password excluded)
    res.json({
      token: generateToken(user._id),
      user: {
        _id:        user._id,
        userId:     user.userId,
        name:       user.name,
        email:      user.email,
        role:       user.role,
        department: user.department,
        program:    user.program,
        semester:   user.semester,
        section:    user.section,
        designation: user.designation,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/me — fetch current logged-in user info
const { protect } = require('../middleware/auth');
router.get('/me', protect, async (req, res) => {
  res.json(req.user);
});

module.exports = router;
