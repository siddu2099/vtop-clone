// models/Timetable.js
const mongoose = require('mongoose');

// One slot = one class period in the weekly timetable
const slotSchema = new mongoose.Schema({
  day:         { type: String, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'] },
  startTime:   { type: String },   // e.g., "08:00"
  endTime:     { type: String },   // e.g., "09:00"
  subjectCode: { type: String },
  subjectName: { type: String },
  room:        { type: String },   // e.g., "AB1-305"
  teacherName: { type: String },
  type:        { type: String, enum: ['Theory','Lab','Tutorial'], default: 'Theory' },
});

const timetableSchema = new mongoose.Schema(
  {
    // Each student (or section) has their own timetable document
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    semester:  { type: Number, required: true },
    slots:     [slotSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Timetable', timetableSchema);
