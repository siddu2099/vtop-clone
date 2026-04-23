// components/Student/StudentDashboard.js
// Student views: Overview, Profile, Attendance, Marks, Timetable
import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/api';

// ── Profile ───────────────────────────────────────────────────────────────
function Profile() {
  const { user } = useAuth();

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  const profileFields = [
    ['Registration No.',  user?.userId],
    ['Full Name',         user?.name],
    ['Email',             user?.email],
    ['Department',        user?.department],
    ['Program',           user?.program],
    ['Semester',          user?.semester ? `Semester ${user.semester}` : '—'],
    ['Section',           user?.section],
    ['Date of Birth',     user?.dateOfBirth || '—'],
    ['Blood Group',       user?.bloodGroup || '—'],
    ['Phone Number',      user?.phone || '—'],
    ["Father's Name",     user?.fatherName || '—'],
    ['Residential Address', user?.address || '—'],
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Student Profile</div>
        <div className="page-subtitle">Personal and academic information</div>
      </div>

      {/* Profile hero banner */}
      <div className="profile-header">
        <div className="profile-avatar">{initials}</div>
        <div style={{ flex: 1 }}>
          <div className="profile-name">{user?.name}</div>
          <div className="profile-id">{user?.userId}</div>
          <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '3px 10px', borderRadius: 20, fontSize: 12 }}>
              {user?.program}
            </span>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '3px 10px', borderRadius: 20, fontSize: 12 }}>
              Semester {user?.semester}
            </span>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '3px 10px', borderRadius: 20, fontSize: 12 }}>
              {user?.section}
            </span>
          </div>
        </div>
        {/* Profile completion indicator */}
        <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.1)', borderRadius: 10, padding: '14px 18px' }}>
          <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 22 }}>VIT-AP</div>
          <div style={{ fontSize: 11, opacity: 0.7, marginTop: 3 }}>University</div>
        </div>
      </div>

      {/* Detail fields grid */}
      <div className="card">
        <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 14, color: '#0a1931', marginBottom: 16 }}>
          📋 Academic & Personal Details
        </div>
        <div className="profile-grid">
          {profileFields.map(([label, value]) => (
            <div className="profile-field" key={label}>
              <div className="profile-field-label">{label}</div>
              <div className="profile-field-value">{value || '—'}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Attendance ────────────────────────────────────────────────────────────
function Attendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/student/attendance').then(r => { setRecords(r.data); setLoading(false); });
  }, []);

  if (loading) return <div className="spinner" />;

  // Compute per-record percentage
  const withPct = records.map(r => ({
    ...r,
    pct: r.totalClasses === 0 ? 0 : (r.attendedClasses / r.totalClasses) * 100,
  }));

  const avgPct  = withPct.length
    ? (withPct.reduce((s, r) => s + r.pct, 0) / withPct.length).toFixed(1)
    : 0;
  const safeCount    = withPct.filter(r => r.pct >= 75).length;
  const shortageCount = withPct.filter(r => r.pct < 75).length;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Attendance</div>
        <div className="page-subtitle">Subject-wise attendance for the current semester</div>
      </div>

      {/* Summary stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)', marginBottom: 22 }}>
        {[
          { label: 'Avg Attendance', value: `${avgPct}%`, bg: '#dbeafe', stroke: '#1565c0' },
          { label: 'Subjects',       value: records.length, bg: '#f1f5f9', stroke: '#475569' },
          { label: 'Safe (≥75%)',    value: safeCount,    bg: '#dcfce7', stroke: '#16a34a' },
          { label: 'Shortage (<75%)',value: shortageCount, bg: '#fee2e2', stroke: '#dc2626' },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-icon" style={{ background: s.bg }}>
              <svg viewBox="0 0 24 24" fill="none" stroke={s.stroke} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={22} height={22}>
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Shortage warning */}
      {shortageCount > 0 && (
        <div className="alert alert-error" style={{ marginBottom: 16 }}>
          ⚠️ You have <strong>{shortageCount}</strong> subject(s) with attendance below 75%.
          You may be detained from the examination. Please attend classes immediately.
        </div>
      )}

      {/* Attendance table */}
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Subject</th>
              <th>Attended</th>
              <th>Total</th>
              <th>Percentage</th>
              <th>Status</th>
              <th>Classes to Reach 75%</th>
            </tr>
          </thead>
          <tbody>
            {withPct.map(r => {
              const color   = r.pct >= 75 ? 'var(--success)' : r.pct >= 60 ? 'var(--warning)' : 'var(--danger)';
              const status  = r.pct >= 75 ? 'Safe' : r.pct >= 60 ? 'Warning' : 'Shortage';
              const badge   = r.pct >= 75 ? 'success' : r.pct >= 60 ? 'warning' : 'danger';

              // How many consecutive classes must attend to reach 75%?
              // Solve: (attended + x) / (total + x) = 0.75
              let classesNeeded = '—';
              if (r.pct < 75) {
                const x = Math.ceil((0.75 * r.totalClasses - r.attendedClasses) / 0.25);
                classesNeeded = x > 0 ? `${x} more classes` : '—';
              }

              return (
                <tr key={r._id}>
                  <td>
                    <code style={{ fontSize: 12, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>
                      {r.subjectCode}
                    </code>
                  </td>
                  <td style={{ fontWeight: 500 }}>{r.subjectName}</td>
                  <td style={{ fontWeight: 600 }}>{r.attendedClasses}</td>
                  <td>{r.totalClasses}</td>
                  <td style={{ width: 200 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="progress" style={{ flex: 1 }}>
                        <div
                          className="progress-bar"
                          style={{ width: `${Math.min(r.pct, 100)}%`, background: color }}
                        />
                      </div>
                      <span style={{ fontWeight: 700, color, minWidth: 46, fontSize: 13 }}>
                        {r.pct.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className={`badge badge-${badge}`}>{status}</span>
                  </td>
                  <td style={{ fontSize: 12, color: r.pct < 75 ? 'var(--danger)' : 'var(--success)' }}>
                    {classesNeeded}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Marks & Grades ────────────────────────────────────────────────────────
function Marks() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/student/marks').then(r => { setRecords(r.data); setLoading(false); });
  }, []);

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-title">Marks View</div>
      <div className="card" style={{ padding: '15px 0' }}>
        
        {/* Top Dropdown Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, marginBottom: 20 }}>
          <label style={{ fontSize: 13, fontWeight: 600 }}>Select Semester</label>
          <select className="form-select" style={{ width: 300, padding: '6px 12px', border: '1px solid #ccc', borderRadius: 4 }}>
            <option>Winter Semester 2025-26</option>
          </select>
        </div>

        {/* Main Table */}
        <div style={{ overflowX: 'auto', padding: '0 15px' }}>
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 40 }}>Sl.No.</th>
                <th>ClassNbr</th>
                <th>Course Code</th>
                <th>Course Title</th>
                <th>Course Type</th>
                <th>Course System</th>
                <th>Faculty</th>
                <th>Slot</th>
                <th>Course Mode</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <React.Fragment key={r._id}>
                  {/* Outer Course Row */}
                  <tr>
                    <td>{i + 1}</td>
                    <td>AP2025264000{100 + i}</td>
                    <td>{r.subjectCode}</td>
                    <td style={{ textAlign: 'left' }}>{r.subjectName}</td>
                    <td>Embedded Theory</td>
                    <td>FFCS</td>
                    <td>Dr. {r.teacherId || 'Faculty'}</td>
                    <td>A1+TA1</td>
                    <td>CBL</td>
                  </tr>
                  {/* Inner Assessments Table */}
                  <tr>
                    <td colSpan={9} style={{ padding: '0', background: '#f9f9f9', borderBottom: '2px solid #ccc' }}>
                      <div style={{ padding: '5px 40px' }}>
                        <table className="nested-table">
                          <thead>
                            <tr>
                              <th style={{ width: 50 }}>Sl.No.</th>
                              <th>Mark Title</th>
                              <th>Max. Mark</th>
                              <th>Weightage %</th>
                              <th>Status</th>
                              <th>Scored Mark</th>
                              <th>Weightage Mark</th>
                              <th>Remark</th>
                            </tr>
                          </thead>
                          <tbody>
                            {r.assessments?.map((a, j) => (
                              <tr key={j}>
                                <td>{j + 1}</td>
                                <td style={{ textAlign: 'left' }}>{a.name}</td>
                                <td>{a.maxMarks}</td>
                                <td>{a.maxMarks === 50 ? '15' : '10'}</td>
                                <td>Present</td>
                                <td>{a.obtained}</td>
                                <td>{((a.obtained / a.maxMarks) * (a.maxMarks === 50 ? 15 : 10)).toFixed(2)}</td>
                                <td>-</td>
                              </tr>
                            ))}
                            {r.finalExam != null && (
                              <tr>
                                <td>{r.assessments?.length + 1}</td>
                                <td style={{ textAlign: 'left' }}>Final Exam</td>
                                <td>{r.maxFinal}</td>
                                <td>40</td>
                                <td>Present</td>
                                <td>{r.finalExam}</td>
                                <td>{((r.finalExam / r.maxFinal) * 40).toFixed(2)}</td>
                                <td>-</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </td>
                  </tr>
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Timetable ─────────────────────────────────────────────────────────────
function Timetable() {
  const [tt, setTt]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/student/timetable').then(r => { setTt(r.data); setLoading(false); });
  }, []);

  const DAYS  = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const TIMES = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

  const findSlot = (day, time, isLab) => {
    // Basic mapping to demo the UI, adapting existing slots
    const fullDay = { 'MON': 'Monday', 'TUE': 'Tuesday', 'WED': 'Wednesday', 'THU': 'Thursday', 'FRI': 'Friday', 'SAT': 'Saturday' }[day];
    return tt?.slots?.find(s => s.day === fullDay && s.startTime === time && (isLab ? s.type === 'Lab' : s.type !== 'Lab'));
  };

  if (loading) return <div className="spinner" />;

  // Unique subjects for the top table
  const uniqueSubjects = [];
  const seenCodes = new Set();
  tt?.slots?.forEach(s => {
    if (!seenCodes.has(s.subjectCode)) {
      seenCodes.add(s.subjectCode);
      uniqueSubjects.push(s);
    }
  });

  return (
    <div>
      <div className="page-title">Time Table</div>
      <div className="card" style={{ padding: '15px 0' }}>

        {/* Top Dropdown Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 10, padding: '0 15px' }}>
          <label style={{ fontSize: 13, fontWeight: 600 }}>Semester</label>
          <select className="form-select" style={{ width: 400, padding: '6px 12px', border: '1px solid #ccc', borderRadius: 4 }}>
            <option>Winter Semester 2025-26</option>
          </select>
        </div>
        
        <div style={{ padding: '0 15px', marginBottom: 15 }}>
          <div style={{ color: '#dc3545', fontSize: 11, fontWeight: 600, marginBottom: 4 }}>* Only Registered Semester</div>
          <div style={{ color: '#dc3545', fontSize: 10 }}>Note: * Students are required to generate the invoice and then proceed to pay the required course fee. Registration is confirmed only if status of the course is "Registered and Approved" (in regular cases) or "Registered, Invoice Generated, Fees Paid and Approved" (when there is a requirement for course fee payment).</div>
        </div>

        {/* Courses Table */}
        <div style={{ overflowX: 'auto', padding: '0 15px', marginBottom: 20 }}>
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 40 }}>Sl.No</th>
                <th>Class Group</th>
                <th>Course</th>
                <th>L T P J C</th>
                <th>Category</th>
                <th>Course Option</th>
                <th>Class Nbr</th>
                <th>Slot-Venue</th>
                <th>Faculty Details</th>
                <th>Registered / Updated Date & Time</th>
                <th>Attendance Date - Type</th>
                <th>Status & Ref No</th>
              </tr>
            </thead>
            <tbody>
              {uniqueSubjects.map((s, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>General (Semester)</td>
                  <td>{s.subjectCode} - {s.subjectName}<br/><span style={{fontSize: 10}}>({s.type === 'Lab' ? 'Embedded Lab' : 'Theory Only'})</span></td>
                  <td>3 0 0 0 3</td>
                  <td>-</td>
                  <td>Regular</td>
                  <td>AP2025264000{100 + i}</td>
                  <td>{s.room}</td>
                  <td>{s.teacherName || 'Faculty'} - SCOPE</td>
                  <td>16-Nov-2025 11:00</td>
                  <td>17-Nov-2025 - Manual</td>
                  <td style={{ color: '#dc3545' }}>Subject to Offering</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ background: '#3a80bc', color: '#fff', textAlign: 'center', padding: '6px', fontSize: 13, fontWeight: 600, marginTop: '2px' }}>
            Total Number Of Credits: 21.0
          </div>
        </div>

        {/* Timetable Grid */}
        <div style={{ overflowX: 'auto', padding: '0 15px' }}>
          <div className="timetable-grid" style={{ minWidth: 1000 }}>
            {/* Grid Header */}
            <div style={{ display: 'grid', gridTemplateColumns: '80px 50px repeat(10, 1fr)', gap: 1, background: '#ccc', border: '1px solid #ccc' }}>
              <div style={{ background: '#d3bfff', padding: 4, gridColumn: '1 / span 2', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <div style={{ fontSize: 10, fontWeight: 600 }}>THEORY</div>
                <div style={{ fontSize: 9 }}>Start</div>
                <div style={{ fontSize: 9 }}>End</div>
              </div>
              {TIMES.map((time, idx) => {
                const end = `${String(+time.split(':')[0] + 1).padStart(2, '0')}:00`;
                return (
                  <div key={'th'+idx} style={{ background: '#d3bfff', textAlign: 'center', padding: 4, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ fontSize: 10, fontWeight: 600, color: 'transparent' }}>.</div>
                    <div style={{ fontSize: 9, color: '#333' }}>{time}</div>
                    <div style={{ fontSize: 9, color: '#333' }}>{end}</div>
                  </div>
                );
              })}

              <div style={{ background: '#add8e6', padding: 4, gridColumn: '1 / span 2', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <div style={{ fontSize: 10, fontWeight: 600 }}>LAB</div>
                <div style={{ fontSize: 9 }}>Start</div>
                <div style={{ fontSize: 9 }}>End</div>
              </div>
              {TIMES.map((time, idx) => {
                const end = `${String(+time.split(':')[0] + 1).padStart(2, '0')}:00`;
                return (
                  <div key={'lb'+idx} style={{ background: '#add8e6', textAlign: 'center', padding: 4, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ fontSize: 10, fontWeight: 600, color: 'transparent' }}>.</div>
                    <div style={{ fontSize: 9, color: '#333' }}>{time}</div>
                    <div style={{ fontSize: 9, color: '#333' }}>{end}</div>
                  </div>
                );
              })}
            </div>

            {/* Grid Body */}
            {DAYS.map((day) => (
              <div key={day} style={{ display: 'grid', gridTemplateColumns: '80px 50px repeat(10, 1fr)', gap: 1, background: '#ccc', borderLeft: '1px solid #ccc', borderRight: '1px solid #ccc', borderBottom: '1px solid #ccc' }}>
                
                {/* Day Header */}
                <div style={{ gridRow: '1 / span 2', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 12, padding: 4 }}>
                  {day}
                </div>

                {/* Theory Row */}
                <div style={{ background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, padding: 4 }}>
                  THEORY
                </div>
                {TIMES.map((time) => {
                  const slot = findSlot(day, time, false);
                  if (time === '13:00') return <div key={time} style={{ background: '#eee', color: '#666', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Lunch</div>;
                  return (
                    <div key={time} className={`tt-slot ${slot ? 'theory' : 'empty'}`}>
                      {slot && <>
                        <div className="tt-code" style={{ fontSize: 9 }}>{slot.subjectCode}-{slot.room}-CB-ALL</div>
                      </>}
                    </div>
                  );
                })}

                {/* Lab Row */}
                <div style={{ background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, padding: 4 }}>
                  LAB
                </div>
                {TIMES.map((time) => {
                  const slot = findSlot(day, time, true);
                  if (time === '13:00') return <div key={time} style={{ background: '#eee', color: '#666', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Lunch</div>;
                  return (
                    <div key={time} className={`tt-slot ${slot ? 'lab' : 'empty'}`}>
                      {slot && <>
                        <div className="tt-code" style={{ fontSize: 9 }}>{slot.subjectCode}-{slot.room}-CB-ALL</div>
                      </>}
                    </div>
                  );
                })}

              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Overview ──────────────────────────────────────────────────────────────
function StudentOverview() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [att, setAtt]     = useState([]);
  const [marks, setMarks] = useState([]);
  const [loadingAtt, setLoadingAtt]   = useState(true);
  const [loadingMarks, setLoadingMarks] = useState(true);

  useEffect(() => {
    API.get('/student/attendance').then(r => { setAtt(r.data); setLoadingAtt(false); });
    API.get('/student/marks').then(r => { setMarks(r.data); setLoadingMarks(false); });
  }, []);

  const avgAtt = att.length
    ? (att.reduce((s, r) => s + (r.totalClasses ? r.attendedClasses / r.totalClasses * 100 : 0), 0) / att.length).toFixed(1)
    : 0;

  const totalCredits = marks.reduce((s, r) => s + (r.credits || 0), 0);
  const sgpa = totalCredits > 0
    ? (marks.reduce((s, r) => s + (r.gradePoint || 0) * (r.credits || 0), 0) / totalCredits).toFixed(2)
    : '—';

  const shortageCount = att.filter(r => r.totalClasses && r.attendedClasses / r.totalClasses * 100 < 75).length;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Hello, {user?.name?.split(' ')[0]}! 👋</div>
        <div className="page-subtitle">
          {user?.userId} &nbsp;|&nbsp; {user?.program}, Semester {user?.semester} &nbsp;|&nbsp; {user?.section}
        </div>
      </div>

      {/* Shortage alert */}
      {!loadingAtt && shortageCount > 0 && (
        <div className="alert alert-error" style={{ marginBottom: 20 }}>
          ⚠️ Attendance shortage in <strong>{shortageCount}</strong> subject(s). Click below to view details.
        </div>
      )}

      {/* KPI stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        {[
          { label: 'Avg Attendance', value: loadingAtt ? '...' : `${avgAtt}%`,    bg: '#dbeafe', stroke: '#1565c0', path: '/student/attendance' },
          { label: 'SGPA',           value: loadingMarks ? '...' : sgpa,          bg: '#dcfce7', stroke: '#16a34a', path: '/student/marks'      },
          { label: 'Subjects',       value: loadingMarks ? '...' : marks.length,  bg: '#fef3c7', stroke: '#d97706', path: '/student/marks'      },
          { label: 'Shortage',       value: loadingAtt ? '...' : shortageCount,   bg: '#fee2e2', stroke: '#dc2626', path: '/student/attendance' },
        ].map(s => (
          <div
            key={s.label}
            className="stat-card"
            style={{ cursor: 'pointer' }}
            onClick={() => navigate(s.path)}
          >
            <div className="stat-icon" style={{ background: s.bg }}>
              <svg viewBox="0 0 24 24" fill="none" stroke={s.stroke} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={22} height={22}>
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick access cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        {[
          { emoji: '📋', label: 'View Attendance',  sub: 'Check subject-wise attendance percentage',   path: '/student/attendance', color: '#1565c0' },
          { emoji: '📊', label: 'Marks & Grades',   sub: 'Internal assessments and semester grades',   path: '/student/marks',      color: '#16a34a' },
          { emoji: '📅', label: 'Time Table',        sub: 'Weekly class and lab schedule',              path: '/student/timetable',  color: '#d97706' },
          { emoji: '👤', label: 'My Profile',        sub: 'Personal and academic information',          path: '/student/profile',    color: '#7c3aed' },
        ].map(c => (
          <div
            key={c.path}
            className="card"
            style={{ cursor: 'pointer', transition: 'transform .15s, box-shadow .15s', borderLeft: `4px solid ${c.color}` }}
            onClick={() => navigate(c.path)}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
          >
            <div style={{ fontSize: 28, marginBottom: 8 }}>{c.emoji}</div>
            <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 14, color: '#0a1931', marginBottom: 4 }}>
              {c.label}
            </div>
            <p style={{ color: '#64748b', fontSize: 12, lineHeight: 1.5 }}>{c.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Grade View ────────────────────────────────────────────────────────────
function GradeView() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/student/marks').then(r => { setRecords(r.data); setLoading(false); });
  }, []);

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-title" style={{ fontSize: 16, marginBottom: 20 }}>Result - Grade View</div>
      <div className="card" style={{ padding: '15px 0' }}>
        
        {/* Top Dropdown Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, marginBottom: 20 }}>
          <label style={{ fontSize: 13, fontWeight: 600 }}>Select Semester</label>
          <select className="form-select" style={{ width: 400, padding: '6px 12px', border: '1px solid #ccc', borderRadius: 4 }}>
            <option>Fall Semester 2025-26</option>
          </select>
        </div>

        {/* Main Table */}
        <div style={{ overflowX: 'auto', padding: '0 15px' }}>
          <table className="table">
            <thead>
              <tr style={{ background: '#3a80bc', color: '#fff' }}>
                <th style={{ width: 50, color: '#fff' }}>Sl.No.</th>
                <th style={{ color: '#fff' }}>Course Code</th>
                <th style={{ color: '#fff' }}>Course Title</th>
                <th style={{ color: '#fff' }}>Course Type</th>
                <th style={{ color: '#fff' }}>Grading Type</th>
                <th style={{ color: '#fff' }}>Grand Total</th>
                <th style={{ color: '#fff' }}>Grade</th>
                <th style={{ width: 100, color: '#fff', textAlign: 'center' }}>View Mark</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => {
                // Compute Grand Total loosely
                let total = 0;
                r.assessments?.forEach(a => {
                   total += ((a.obtained / a.maxMarks) * (a.maxMarks === 50 ? 15 : 10));
                });
                if (r.finalExam != null) {
                   total += ((r.finalExam / r.maxFinal) * 40);
                }
                const grandTotal = total > 0 ? Math.round((total / 0.7)) : '-'; // rough scale to 100

                return (
                  <tr key={r._id}>
                    <td>{i + 1}</td>
                    <td>{r.subjectCode}</td>
                    <td style={{ textAlign: 'left' }}>{r.subjectName}</td>
                    <td>{r.subjectCode.includes('L') ? 'Embedded Theory and Lab' : 'Theory Only'}</td>
                    <td>RG</td>
                    <td>{grandTotal}</td>
                    <td>{r.grade}</td>
                    <td style={{ textAlign: 'center' }}>
                      <button className="btn btn-primary btn-sm" style={{ width: '80%', background: '#3a80bc', borderColor: '#3a80bc' }}>+</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 10, fontSize: 11 }}>
            <div style={{ width: 20, height: 10, background: '#c8e6c9', border: '1px solid #81c784' }}></div>
            <span>Course not included in GPA/CGPA</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Router wrapper ────────────────────────────────────────────────────────
export default function StudentDashboard() {
  return (
    <Routes>
      <Route index              element={<StudentOverview />} />
      <Route path="profile"    element={<Profile />} />
      <Route path="attendance" element={<Attendance />} />
      <Route path="marks"      element={<Marks />} />
      <Route path="timetable"  element={<Timetable />} />
      <Route path="grades"     element={<GradeView />} />
    </Routes>
  );
}
