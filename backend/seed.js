// seed.js — Populate DB with demo data
// Run: node seed.js
require('dotenv').config();
const mongoose   = require('mongoose');
const User       = require('./models/User');
const Attendance = require('./models/Attendance');
const Marks      = require('./models/Marks');
const Timetable  = require('./models/Timetable');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB — seeding...');

  // ── Clear existing data ────────────────────────────────────────────────
  await User.deleteMany({ role: { $ne: 'admin' } }); // keep admin
  await Attendance.deleteMany({});
  await Marks.deleteMany({});
  await Timetable.deleteMany({});

  // ── Create Teachers ────────────────────────────────────────────────────
  const teacher1 = await User.create({
    userId:         'EMP001',
    name:           'Dr. Ramesh Kumar',
    email:          'ramesh.kumar@vitap.ac.in',
    password:       'Teacher@123',
    role:           'teacher',
    department:     'Computer Science & Engineering',
    designation:    'Associate Professor',
    specialization: 'Data Structures & Algorithms',
    subjectCodes:   ['CS101', 'CS201'],
  });

  const teacher2 = await User.create({
    userId:         'EMP002',
    name:           'Dr. Priya Sharma',
    email:          'priya.sharma@vitap.ac.in',
    password:       'Teacher@123',
    role:           'teacher',
    department:     'Computer Science & Engineering',
    designation:    'Professor',
    specialization: 'Database Management Systems',
    subjectCodes:   ['CS301', 'CS401'],
  });

  console.log('✅ Teachers created');

  // ── Create Students ────────────────────────────────────────────────────
  const student1 = await User.create({
    userId:      '21BCE1234',
    name:        'Arjun Reddy',
    email:       'arjun.reddy@vitap.ac.in',
    password:    'Student@123',
    role:        'student',
    department:  'Computer Science & Engineering',
    program:     'B.Tech',
    semester:    5,
    section:     'CS-A',
    dateOfBirth: '2003-06-15',
    phone:       '9876543210',
    bloodGroup:  'O+',
    fatherName:  'Venkat Reddy',
    address:     'Flat 12, Andhra Colony, Vijayawada, AP - 520001',
    photoUrl:    'https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun',
  });

  const student2 = await User.create({
    userId:      '21BCE5678',
    name:        'Sneha Patel',
    email:       'sneha.patel@vitap.ac.in',
    password:    'Student@123',
    role:        'student',
    department:  'Computer Science & Engineering',
    program:     'B.Tech',
    semester:    5,
    section:     'CS-A',
    dateOfBirth: '2003-09-22',
    phone:       '9123456789',
    bloodGroup:  'A+',
    fatherName:  'Mahesh Patel',
    address:     'H.No. 45, Gandhi Nagar, Amaravati, AP - 522020',
    photoUrl:    'https://api.dicebear.com/7.x/avataaars/svg?seed=Sneha',
  });

  console.log('✅ Students created');

  // ── Attendance Records ────────────────────────────────────────────────
  const subjects = [
    { code: 'CS101', name: 'Data Structures', teacher: teacher1._id },
    { code: 'CS201', name: 'Algorithms Design', teacher: teacher1._id },
    { code: 'CS301', name: 'DBMS', teacher: teacher2._id },
    { code: 'CS401', name: 'Operating Systems', teacher: teacher2._id },
    { code: 'CS501', name: 'Computer Networks', teacher: teacher2._id },
  ];

  // Student 1 attendance
  const s1Attendance = [
    { ...subjects[0], total: 45, attended: 40 },
    { ...subjects[1], total: 42, attended: 35 },
    { ...subjects[2], total: 40, attended: 38 },
    { ...subjects[3], total: 44, attended: 30 }, // below 75%
    { ...subjects[4], total: 38, attended: 36 },
  ];

  for (const s of s1Attendance) {
    await Attendance.create({
      studentId:      student1._id,
      subjectCode:    s.code,
      subjectName:    s.name,
      totalClasses:   s.total,
      attendedClasses: s.attended,
      teacherId:      s.teacher,
    });
  }

  // Student 2 attendance
  const s2Attendance = [
    { ...subjects[0], total: 45, attended: 43 },
    { ...subjects[1], total: 42, attended: 40 },
    { ...subjects[2], total: 40, attended: 39 },
    { ...subjects[3], total: 44, attended: 42 },
    { ...subjects[4], total: 38, attended: 37 },
  ];

  for (const s of s2Attendance) {
    await Attendance.create({
      studentId:      student2._id,
      subjectCode:    s.code,
      subjectName:    s.name,
      totalClasses:   s.total,
      attendedClasses: s.attended,
      teacherId:      s.teacher,
    });
  }

  console.log('✅ Attendance records created');

  // ── Marks Records ──────────────────────────────────────────────────────
  const marksData = [
    {
      subjectCode: 'CS101', subjectName: 'Data Structures', teacher: teacher1._id, credits: 4,
      assessments: [
        { name: 'CAT-1', maxMarks: 50, obtained: 42 },
        { name: 'CAT-2', maxMarks: 50, obtained: 45 },
        { name: 'Assignment', maxMarks: 20, obtained: 18 },
      ],
      finalExam: 78, maxFinal: 100, grade: 'A Grade', gradePoint: 9,
    },
    {
      subjectCode: 'CS201', subjectName: 'Algorithms Design', teacher: teacher1._id, credits: 3,
      assessments: [
        { name: 'CAT-1', maxMarks: 50, obtained: 38 },
        { name: 'CAT-2', maxMarks: 50, obtained: 40 },
        { name: 'Assignment', maxMarks: 20, obtained: 15 },
      ],
      finalExam: 72, maxFinal: 100, grade: 'B Grade', gradePoint: 8,
    },
    {
      subjectCode: 'CS301', subjectName: 'DBMS', teacher: teacher2._id, credits: 4,
      assessments: [
        { name: 'CAT-1', maxMarks: 50, obtained: 46 },
        { name: 'CAT-2', maxMarks: 50, obtained: 48 },
        { name: 'Lab', maxMarks: 30, obtained: 28 },
      ],
      finalExam: 85, maxFinal: 100, grade: 'S Grade', gradePoint: 10,
    },
    {
      subjectCode: 'CS401', subjectName: 'Operating Systems', teacher: teacher2._id, credits: 3,
      assessments: [
        { name: 'CAT-1', maxMarks: 50, obtained: 35 },
        { name: 'CAT-2', maxMarks: 50, obtained: 37 },
      ],
      finalExam: 68, maxFinal: 100, grade: 'C Grade', gradePoint: 7,
    },
    {
      subjectCode: 'CS501', subjectName: 'Computer Networks', teacher: teacher2._id, credits: 3,
      assessments: [
        { name: 'CAT-1', maxMarks: 50, obtained: 40 },
        { name: 'CAT-2', maxMarks: 50, obtained: 43 },
      ],
      finalExam: 75, maxFinal: 100, grade: 'A Grade', gradePoint: 9,
    },
  ];

  for (const m of marksData) {
    await Marks.create({ studentId: student1._id, ...m, teacherId: m.teacher });
  }

  // Student 2 slightly different marks
  const marks2Data = marksData.map(m => ({
    ...m,
    assessments: m.assessments.map(a => ({ ...a, obtained: Math.min(a.maxMarks, a.obtained + 2) })),
    finalExam: Math.min(100, m.finalExam + 5),
    grade: 'S Grade', gradePoint: 10,
  }));
  for (const m of marks2Data) {
    await Marks.create({ studentId: student2._id, ...m, teacherId: m.teacher });
  }

  console.log('✅ Marks records created');

  // ── Timetable ──────────────────────────────────────────────────────────
  const ttSlots = [
    { day: 'Monday',    startTime: '08:00', endTime: '09:00', subjectCode: 'CS101', subjectName: 'Data Structures',   room: 'AB1-305', teacherName: 'Dr. Ramesh Kumar',  type: 'Theory' },
    { day: 'Monday',    startTime: '09:00', endTime: '10:00', subjectCode: 'CS301', subjectName: 'DBMS',              room: 'AB1-306', teacherName: 'Dr. Priya Sharma',   type: 'Theory' },
    { day: 'Monday',    startTime: '11:00', endTime: '13:00', subjectCode: 'CS301', subjectName: 'DBMS Lab',          room: 'CompLab-1', teacherName: 'Dr. Priya Sharma', type: 'Lab'    },
    { day: 'Tuesday',   startTime: '08:00', endTime: '09:00', subjectCode: 'CS201', subjectName: 'Algorithms Design', room: 'AB1-305', teacherName: 'Dr. Ramesh Kumar',  type: 'Theory' },
    { day: 'Tuesday',   startTime: '09:00', endTime: '10:00', subjectCode: 'CS401', subjectName: 'Operating Systems', room: 'AB2-101', teacherName: 'Dr. Priya Sharma',   type: 'Theory' },
    { day: 'Tuesday',   startTime: '11:00', endTime: '12:00', subjectCode: 'CS501', subjectName: 'Computer Networks', room: 'AB1-307', teacherName: 'Dr. Priya Sharma',   type: 'Theory' },
    { day: 'Wednesday', startTime: '08:00', endTime: '09:00', subjectCode: 'CS101', subjectName: 'Data Structures',   room: 'AB1-305', teacherName: 'Dr. Ramesh Kumar',  type: 'Theory' },
    { day: 'Wednesday', startTime: '10:00', endTime: '12:00', subjectCode: 'CS201', subjectName: 'Algorithms Lab',    room: 'CompLab-2', teacherName: 'Dr. Ramesh Kumar', type: 'Lab'   },
    { day: 'Thursday',  startTime: '08:00', endTime: '09:00', subjectCode: 'CS401', subjectName: 'Operating Systems', room: 'AB2-101', teacherName: 'Dr. Priya Sharma',   type: 'Theory' },
    { day: 'Thursday',  startTime: '09:00', endTime: '10:00', subjectCode: 'CS501', subjectName: 'Computer Networks', room: 'AB1-307', teacherName: 'Dr. Priya Sharma',   type: 'Theory' },
    { day: 'Thursday',  startTime: '11:00', endTime: '12:00', subjectCode: 'CS301', subjectName: 'DBMS',              room: 'AB1-306', teacherName: 'Dr. Priya Sharma',   type: 'Tutorial' },
    { day: 'Friday',    startTime: '08:00', endTime: '09:00', subjectCode: 'CS101', subjectName: 'Data Structures',   room: 'AB1-305', teacherName: 'Dr. Ramesh Kumar',  type: 'Tutorial' },
    { day: 'Friday',    startTime: '09:00', endTime: '10:00', subjectCode: 'CS201', subjectName: 'Algorithms Design', room: 'AB1-305', teacherName: 'Dr. Ramesh Kumar',  type: 'Theory' },
    { day: 'Friday',    startTime: '11:00', endTime: '12:00', subjectCode: 'CS501', subjectName: 'Computer Networks', room: 'AB1-307', teacherName: 'Dr. Priya Sharma',   type: 'Theory' },
  ];

  await Timetable.create({ studentId: student1._id, semester: 5, slots: ttSlots });
  await Timetable.create({ studentId: student2._id, semester: 5, slots: ttSlots });

  console.log('✅ Timetable created');
  console.log('\n🎉 Seeding complete! Test credentials:');
  console.log('   Admin:   admin@vitap.ac.in / Admin@123');
  console.log('   Teacher: EMP001 / Teacher@123');
  console.log('   Teacher: EMP002 / Teacher@123');
  console.log('   Student: 21BCE1234 / Student@123');
  console.log('   Student: 21BCE5678 / Student@123');

  await mongoose.disconnect();
};

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
