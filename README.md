# 🏛️ VTOP Clone — VIT-AP University Portal (MERN Stack)

A full-stack clone of the VIT-AP University VTOP (Vellore Tech Online Portal) built with **MongoDB, Express.js, React, Node.js**.

---

## 🎨 Theme
- **Navy Blue** (`#0a1931`) — Primary sidebar and headers
- **Royal Blue** (`#1565c0`) — Action buttons and active states
- **Light Blue / Cyan** (`#00bcd4`) — Accent highlights
- **White / Light Gray** — Content backgrounds
- Font: **Inter** (body) + **Poppins** (headings)

---

## 📁 Project Structure

```
vtop-clone/
├── backend/
│   ├── models/
│   │   ├── User.js          # Mongoose schema — admin/teacher/student
│   │   ├── Attendance.js    # Per-student per-subject attendance records
│   │   ├── Marks.js         # Internal assessments + final exam + grade
│   │   └── Timetable.js     # Weekly timetable slots per student
│   ├── routes/
│   │   ├── authRoutes.js    # POST /api/auth/login, GET /api/auth/me
│   │   ├── adminRoutes.js   # Admin CRUD — /api/admin/*
│   │   ├── studentRoutes.js # Student reads — /api/student/*
│   │   └── teacherRoutes.js # Teacher CRUD — /api/teacher/*
│   ├── middleware/
│   │   └── auth.js          # JWT protect() + role authorize()
│   ├── server.js            # Express entry point + admin init
│   ├── seed.js              # Demo data seeder
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js                     # React root
        ├── App.js                       # Router + PrivateRoute guards
        ├── index.css                    # Global CSS with VIT-AP theme variables
        ├── context/
        │   └── AuthContext.js           # JWT auth state (login/logout)
        ├── utils/
        │   └── api.js                   # Axios instance with auto-auth header
        ├── pages/
        │   └── LoginPage.js             # Login form + demo credential cards
        └── components/
            ├── Layout/
            │   └── DashboardLayout.js   # Collapsible sidebar + top navbar
            ├── Admin/
            │   └── AdminDashboard.js    # Overview, UserList, AddUser pages
            ├── Student/
            │   └── StudentDashboard.js  # Overview, Profile, Attendance, Marks, Timetable
            └── Teacher/
                └── TeacherDashboard.js  # Overview, Students, AttendanceManager, MarksManager
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local on port 27017 **or** MongoDB Atlas URI)

### 1. Clone & install

```bash
git clone <repo-url>
cd vtop-clone

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### 2. Configure environment

```bash
cd backend
cp .env.example .env
# Edit .env — set MONGO_URI to your MongoDB connection string
```

**.env contents:**
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/vtop_db
JWT_SECRET=vtop_super_secret_jwt_key_2024
ADMIN_EMAIL=admin@vitap.ac.in
ADMIN_PASSWORD=Admin@123
```

### 3. Seed the database

```bash
cd backend
node seed.js
```

Output:
```
✅ Teachers created
✅ Students created
✅ Attendance records created
✅ Marks records created
✅ Timetable created

🎉 Seeding complete! Test credentials:
   Admin:   admin@vitap.ac.in / Admin@123
   Teacher: EMP001 / Teacher@123
   Teacher: EMP002 / Teacher@123
   Student: 21BCE1234 / Student@123
   Student: 21BCE5678 / Student@123
```

### 4. Start the backend

```bash
cd backend
npm run dev      # Uses nodemon for hot-reload
# OR
npm start
```

Server runs on: `http://localhost:5000`

### 5. Start the frontend

```bash
cd frontend
npm start
```

App runs on: `http://localhost:3000`

---

## 🔐 Authentication & Security

| Aspect | Implementation |
|--------|----------------|
| Auth method | JWT tokens (7-day expiry) |
| Password storage | bcryptjs (salt rounds: 10) |
| No open registration | Admin-only account creation |
| Route guards | `protect` middleware (JWT verify) + `authorize` (role check) |
| Token storage | `localStorage` (auto-injected by Axios interceptor) |
| Auto-redirect | 401 response clears token and redirects to login |

**Security rule:** There is **no** `POST /api/auth/register` endpoint. Only the admin can create accounts via `POST /api/admin/users`.

---

## 👤 Role Credentials & Features

### 🛡️ Admin — `admin@vitap.ac.in` / `Admin@123`
- Dashboard with user statistics
- View all users with search & filter by role
- Create student/teacher accounts (with full profile fields)
- Delete student/teacher accounts (admin account is protected)

### 📚 Teacher — `EMP001` / `Teacher@123`
- Dashboard with student count & attendance overview
- View list of assigned students
- **Attendance Manager**: Add new records, edit existing (totalClasses / attendedClasses), live percentage preview
- **Marks Manager**: Add marks with multiple custom assessments (CAT-1, CAT-2, Lab, etc.), final exam, grade, grade points, credits

### 🎓 Student — `21BCE1234` / `Student@123`
- Dashboard with KPI stats (avg attendance, SGPA, shortage count)
- **Profile**: Full personal & academic information
- **Attendance**: Subject-wise attendance with progress bars, safe/warning/shortage status, and "classes needed to reach 75%" calculator
- **Marks**: Assessments breakdown, grade badges, SGPA calculation, grade distribution summary
- **Timetable**: Full weekly visual grid (Monday–Friday, 08:00–15:00) with color-coded Theory/Lab/Tutorial slots

---

## 🗄️ Database Schemas

### User
```
userId, name, email, password (hashed), role (admin/teacher/student)
department, program, semester, section            — student fields
designation, specialization, subjectCodes[]      — teacher fields
dateOfBirth, phone, bloodGroup, fatherName, address — student profile
```

### Attendance
```
studentId (ref: User), subjectCode, subjectName
totalClasses, attendedClasses
teacherId (ref: User)
Virtual: percentage (computed)
```

### Marks
```
studentId (ref: User), subjectCode, subjectName, teacherId (ref: User)
assessments: [{ name, maxMarks, obtained }]
finalExam, maxFinal, grade, gradePoint, credits
```

### Timetable
```
studentId (ref: User), semester
slots: [{ day, startTime, endTime, subjectCode, subjectName, room, teacherName, type }]
```

---

## 🛠️ API Reference

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | Public | Login with userId + password |
| GET | `/api/auth/me` | Any | Get current user info |
| GET | `/api/admin/users` | Admin | List all users |
| POST | `/api/admin/users` | Admin | Create student/teacher |
| DELETE | `/api/admin/users/:id` | Admin | Delete user |
| GET | `/api/student/profile` | Student | Own profile |
| GET | `/api/student/attendance` | Student | Own attendance |
| GET | `/api/student/marks` | Student | Own marks |
| GET | `/api/student/timetable` | Student | Own timetable |
| GET | `/api/teacher/students` | Teacher | Assigned students |
| GET/POST/PUT | `/api/teacher/attendance` | Teacher | Attendance CRUD |
| GET/POST/PUT | `/api/teacher/marks` | Teacher | Marks CRUD |

---

## 🧪 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router 6 |
| Styling | Pure CSS with CSS custom properties (VIT-AP theme) |
| HTTP client | Axios with interceptors |
| Backend | Node.js, Express 4 |
| Database | MongoDB with Mongoose ODM |
| Auth | JSON Web Tokens (jsonwebtoken) |
| Password | bcryptjs |
| Dev server | nodemon |

---

## 📝 Notes

- The **default admin** is created automatically on server startup — no manual seeding needed for admin.
- Run `seed.js` to get demo teachers, students, attendance, marks, and timetable data.
- The frontend proxies `/api/*` to `localhost:5000` via the `proxy` field in `frontend/package.json`.
- For production, replace the proxy with `REACT_APP_API_URL` environment variable and deploy separately.
