// models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    // Unique login ID (e.g., 21BCE1234 for students, EMP001 for teachers)
    userId: { type: String, required: true, unique: true, trim: true },
    name:   { type: String, required: true, trim: true },
    email:  { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },

    // Role-based access control
    role: { type: String, enum: ['admin', 'teacher', 'student'], required: true },

    // Student-specific profile fields
    department:  { type: String, default: '' },
    program:     { type: String, default: '' },  // B.Tech, M.Tech, etc.
    semester:    { type: Number, default: 1 },
    section:     { type: String, default: '' },
    dateOfBirth: { type: String, default: '' },
    phone:       { type: String, default: '' },
    bloodGroup:  { type: String, default: '' },
    fatherName:  { type: String, default: '' },
    address:     { type: String, default: '' },
    photoUrl:    { type: String, default: '' },

    // Teacher-specific fields
    designation:  { type: String, default: '' },
    specialization: { type: String, default: '' },
    // Array of subject codes this teacher handles
    subjectCodes: [{ type: String }],
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance method to verify password during login
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
