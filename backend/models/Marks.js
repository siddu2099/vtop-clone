// models/Marks.js
const mongoose = require('mongoose');

const assessmentSchema = new mongoose.Schema({
  name:      { type: String },   // e.g., "CAT-1", "CAT-2", "Assignment"
  maxMarks:  { type: Number },
  obtained:  { type: Number },
});

const marksSchema = new mongoose.Schema(
  {
    studentId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subjectCode: { type: String, required: true },
    subjectName: { type: String, required: true },
    teacherId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // Array of assessments (CAT-1, CAT-2, Lab, etc.)
    assessments: [assessmentSchema],

    // Final exam and grade
    finalExam:   { type: Number, default: null },
    maxFinal:    { type: Number, default: 100 },
    grade:       { type: String, default: '' },  // A+, A, B+, etc.
    gradePoint:  { type: Number, default: 0 },
    credits:     { type: Number, default: 3 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Marks', marksSchema);
