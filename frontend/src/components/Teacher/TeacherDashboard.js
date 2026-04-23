// components/Teacher/TeacherDashboard.js
// Teacher views: Overview, Student list, Attendance CRUD, Marks CRUD
import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/api';

// ── Reusable inline SVG icon ──────────────────────────────────────────────
const Icon = ({ path, size = 20 }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
    strokeLinecap="round" strokeLinejoin="round" width={size} height={size}>
    <path d={path} />
  </svg>
);

// ── Teacher Overview ───────────────────────────────────────────────────────
function TeacherOverview() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [attRecords, setAttRecords] = useState([]);
  const [marksRecords, setMarksRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/teacher/students'),
      API.get('/teacher/attendance'),
      API.get('/teacher/marks'),
    ]).then(([s, a, m]) => {
      setStudents(s.data);
      setAttRecords(a.data);
      setMarksRecords(m.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="spinner" />;

  // Compute average attendance across all records
  const avgAtt = attRecords.length
    ? (attRecords.reduce((s, r) => s + (r.totalClasses ? r.attendedClasses / r.totalClasses * 100 : 0), 0) / attRecords.length).toFixed(1)
    : 0;

  const shortageStudents = new Set(
    attRecords
      .filter(r => r.totalClasses && r.attendedClasses / r.totalClasses * 100 < 75)
      .map(r => r.studentId?._id)
  ).size;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Welcome, {user?.name}! 👋</div>
        <div className="page-subtitle">
          {user?.designation} &nbsp;·&nbsp; {user?.department}
          {user?.specialization && ` &nbsp;·&nbsp; ${user?.specialization}`}
        </div>
      </div>

      {/* KPI stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        {[
          { label: 'My Students',    value: students.length,    bg: '#dbeafe', stroke: '#1565c0', path: '/teacher/students'   },
          { label: 'Avg Attendance', value: `${avgAtt}%`,       bg: '#dcfce7', stroke: '#16a34a', path: '/teacher/attendance' },
          { label: 'Marks Records',  value: marksRecords.length,bg: '#fef3c7', stroke: '#d97706', path: '/teacher/marks'      },
          { label: 'Att Shortage',   value: shortageStudents,   bg: '#fee2e2', stroke: '#dc2626', path: '/teacher/attendance' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate(s.path)}>
            <div className="stat-icon" style={{ background: s.bg }}>
              <svg viewBox="0 0 24 24" fill="none" stroke={s.stroke} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={22} height={22}>
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8z" />
              </svg>
            </div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick action cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
        {[
          { emoji: '👥', label: 'My Students',     sub: 'View all students under your subjects',  path: '/teacher/students',   color: '#1565c0' },
          { emoji: '📋', label: 'Manage Attendance', sub: 'Add and edit attendance records',       path: '/teacher/attendance', color: '#16a34a' },
          { emoji: '📊', label: 'Manage Marks',     sub: 'Enter and update student grades',        path: '/teacher/marks',      color: '#d97706' },
        ].map(c => (
          <div
            key={c.path} className="card"
            style={{ cursor: 'pointer', borderLeft: `4px solid ${c.color}`, transition: 'transform .15s' }}
            onClick={() => navigate(c.path)}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform = ''}
          >
            <div style={{ fontSize: 28, marginBottom: 8 }}>{c.emoji}</div>
            <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 14, color: '#0a1931', marginBottom: 4 }}>{c.label}</div>
            <p style={{ color: '#64748b', fontSize: 12, lineHeight: 1.5 }}>{c.sub}</p>
          </div>
        ))}
      </div>

      {/* Recent attendance records mini-table */}
      {attRecords.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 14, color: '#0a1931' }}>Recent Attendance Updates</div>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/teacher/attendance')}>View All</button>
          </div>
          <table className="table">
            <thead>
              <tr><th>Student</th><th>Subject</th><th>Attended/Total</th><th>%</th></tr>
            </thead>
            <tbody>
              {attRecords.slice(0, 5).map(r => {
                const pct = r.totalClasses ? (r.attendedClasses / r.totalClasses * 100) : 0;
                return (
                  <tr key={r._id}>
                    <td style={{ fontWeight: 500 }}>
                      {r.studentId?.name}
                      <span style={{ color: '#94a3b8', fontSize: 11, marginLeft: 6 }}>({r.studentId?.userId})</span>
                    </td>
                    <td>{r.subjectCode} — {r.subjectName}</td>
                    <td>{r.attendedClasses}/{r.totalClasses}</td>
                    <td>
                      <span style={{ fontWeight: 700, color: pct >= 75 ? 'var(--success)' : pct >= 60 ? 'var(--warning)' : 'var(--danger)' }}>
                        {pct.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Student List ──────────────────────────────────────────────────────────
function StudentList() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading]  = useState(true);
  const [search, setSearch]    = useState('');

  useEffect(() => {
    API.get('/teacher/students').then(r => { setStudents(r.data); setLoading(false); });
  }, []);

  const visible = students.filter(s =>
    search === '' ||
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.userId.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">My Students</div>
        <div className="page-subtitle">{students.length} students assigned to your subjects</div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
          <input
            className="form-control"
            style={{ maxWidth: 280 }}
            placeholder="Search by name or ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>#</th><th>Reg. No.</th><th>Name</th><th>Department</th><th>Section</th><th>Semester</th><th>Email</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', color: '#94a3b8', padding: 32 }}>No students found</td></tr>
            ) : visible.map((s, i) => (
              <tr key={s._id}>
                <td style={{ color: '#94a3b8', fontSize: 12 }}>{i + 1}</td>
                <td>
                  <code style={{ fontSize: 12, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>
                    {s.userId}
                  </code>
                </td>
                <td style={{ fontWeight: 500 }}>{s.name}</td>
                <td style={{ color: '#64748b', fontSize: 12 }}>{s.department}</td>
                <td><span className="badge badge-info">{s.section}</span></td>
                <td>Sem {s.semester}</td>
                <td style={{ color: '#64748b', fontSize: 12 }}>{s.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Attendance Manager (CRUD) ─────────────────────────────────────────────
function AttendanceManager() {
  const [records, setRecords]   = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [editId, setEditId]     = useState(null);  // _id of record being edited
  const [msg, setMsg]           = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const emptyForm = { studentId: '', subjectCode: '', subjectName: '', totalClasses: '', attendedClasses: '' };
  const [form, setForm] = useState(emptyForm);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([API.get('/teacher/attendance'), API.get('/teacher/students')])
      .then(([att, stu]) => {
        setRecords(att.data);
        setStudents(stu.data);
        setLoading(false);
      });
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (+form.attendedClasses > +form.totalClasses) {
      setMsg({ type: 'error', text: 'Attended classes cannot exceed total classes.' });
      return;
    }
    setSubmitting(true);
    try {
      if (editId) {
        await API.put(`/teacher/attendance/${editId}`, {
          totalClasses: +form.totalClasses,
          attendedClasses: +form.attendedClasses,
        });
        setMsg({ type: 'success', text: '✅ Attendance record updated successfully.' });
      } else {
        await API.post('/teacher/attendance', {
          ...form,
          totalClasses: +form.totalClasses,
          attendedClasses: +form.attendedClasses,
        });
        setMsg({ type: 'success', text: '✅ Attendance record added successfully.' });
      }
      setForm(emptyForm);
      setEditId(null);
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to save record.' });
    } finally {
      setSubmitting(false);
      setTimeout(() => setMsg({ type: '', text: '' }), 4000);
    }
  };

  const startEdit = (r) => {
    setEditId(r._id);
    setForm({
      studentId:      r.studentId?._id || '',
      subjectCode:    r.subjectCode,
      subjectName:    r.subjectName,
      totalClasses:   r.totalClasses,
      attendedClasses: r.attendedClasses,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => { setEditId(null); setForm(emptyForm); };

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Manage Attendance</div>
        <div className="page-subtitle">Add or edit student attendance records for your subjects</div>
      </div>

      {msg.text && (
        <div className={`alert alert-${msg.type === 'success' ? 'success' : 'error'}`}>
          {msg.text}
        </div>
      )}

      {/* ── Form ── */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 15, color: '#0a1931', marginBottom: 16 }}>
          {editId ? '✏️ Edit Attendance Record' : '➕ Add Attendance Record'}
        </div>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {/* Student selector — disabled in edit mode */}
            <div className="form-group">
              <label className="form-label">Student *</label>
              <select
                className="form-control form-select"
                value={form.studentId}
                onChange={e => set('studentId', e.target.value)}
                required
                disabled={!!editId}
              >
                <option value="">Select student...</option>
                {students.map(s => (
                  <option key={s._id} value={s._id}>{s.name} ({s.userId})</option>
                ))}
              </select>
            </div>

            {/* Subject code — disabled in edit mode */}
            <div className="form-group">
              <label className="form-label">Subject Code *</label>
              <input
                className="form-control"
                value={form.subjectCode}
                onChange={e => set('subjectCode', e.target.value.toUpperCase())}
                placeholder="CS101"
                required
                disabled={!!editId}
              />
            </div>

            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Subject Name *</label>
              <input
                className="form-control"
                value={form.subjectName}
                onChange={e => set('subjectName', e.target.value)}
                placeholder="Data Structures"
                required
                disabled={!!editId}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Total Classes Conducted *</label>
              <input
                className="form-control"
                type="number"
                min={0}
                value={form.totalClasses}
                onChange={e => set('totalClasses', e.target.value)}
                placeholder="45"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Classes Attended *</label>
              <input
                className="form-control"
                type="number"
                min={0}
                value={form.attendedClasses}
                onChange={e => set('attendedClasses', e.target.value)}
                placeholder="38"
                required
              />
            </div>

            {/* Live preview */}
            {form.totalClasses > 0 && (
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <div style={{ background: '#f8fafc', borderRadius: 8, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span style={{ fontSize: 13, color: '#64748b' }}>Preview:</span>
                  {(() => {
                    const pct = (+form.attendedClasses / +form.totalClasses * 100);
                    const color = pct >= 75 ? 'var(--success)' : pct >= 60 ? 'var(--warning)' : 'var(--danger)';
                    return (
                      <>
                        <div className="progress" style={{ flex: 1 }}>
                          <div className="progress-bar" style={{ width: `${Math.min(pct, 100)}%`, background: color }} />
                        </div>
                        <span style={{ fontWeight: 700, color, minWidth: 50 }}>{pct.toFixed(1)}%</span>
                        <span className={`badge badge-${pct >= 75 ? 'success' : pct >= 60 ? 'warning' : 'danger'}`}>
                          {pct >= 75 ? 'Safe' : pct >= 60 ? 'Warning' : 'Shortage'}
                        </span>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
            <button className="btn btn-success" type="submit" disabled={submitting}>
              {submitting ? '⏳ Saving...' : editId ? '💾 Update Record' : '➕ Add Record'}
            </button>
            {editId && (
              <button className="btn btn-outline" type="button" onClick={cancelEdit}>
                ✕ Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* ── Records table ── */}
      <div className="card">
        <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 14, color: '#0a1931', marginBottom: 14 }}>
          All Attendance Records ({records.length})
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Student</th><th>Subject</th><th>Attended</th><th>Total</th><th>Percentage</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: '#94a3b8', padding: 32 }}>No records yet. Add one above.</td></tr>
              ) : records.map(r => {
                const pct = r.totalClasses ? (r.attendedClasses / r.totalClasses * 100) : 0;
                const color = pct >= 75 ? 'var(--success)' : pct >= 60 ? 'var(--warning)' : 'var(--danger)';
                return (
                  <tr key={r._id} style={{ background: editId === r._id ? '#eff6ff' : '' }}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{r.studentId?.name}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>{r.studentId?.userId} · {r.studentId?.section}</div>
                    </td>
                    <td>
                      <code style={{ fontSize: 12, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{r.subjectCode}</code>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{r.subjectName}</div>
                    </td>
                    <td style={{ fontWeight: 600 }}>{r.attendedClasses}</td>
                    <td>{r.totalClasses}</td>
                    <td style={{ width: 160 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress" style={{ flex: 1 }}>
                          <div className="progress-bar" style={{ width: `${Math.min(pct, 100)}%`, background: color }} />
                        </div>
                        <span style={{ fontWeight: 700, color, fontSize: 12, minWidth: 40 }}>{pct.toFixed(1)}%</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-${pct >= 75 ? 'success' : pct >= 60 ? 'warning' : 'danger'}`}>
                        {pct >= 75 ? 'Safe' : pct >= 60 ? 'Warning' : 'Shortage'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => startEdit(r)}
                        disabled={!!editId && editId !== r._id}
                      >
                        ✏️ Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Marks Manager (CRUD) ──────────────────────────────────────────────────
function MarksManager() {
  const [records, setRecords]   = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [editId, setEditId]     = useState(null);
  const [msg, setMsg]           = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const emptyForm = {
    studentId: '', subjectCode: '', subjectName: '',
    finalExam: '', maxFinal: 100, grade: 'S Grade', gradePoint: 10, credits: 3,
    assessments: [
      { name: 'CAT-1', maxMarks: 50, obtained: '' },
      { name: 'CAT-2', maxMarks: 50, obtained: '' },
    ],
  };
  const [form, setForm] = useState(emptyForm);

  const setField = (k, v) => setForm(p => ({ ...p, [k]: v }));

  // Update a single assessment item
  const setAssessment = (idx, field, value) => {
    setForm(p => ({
      ...p,
      assessments: p.assessments.map((a, i) => i === idx ? { ...a, [field]: value } : a),
    }));
  };

  const addAssessment = () => {
    setForm(p => ({ ...p, assessments: [...p.assessments, { name: '', maxMarks: 50, obtained: '' }] }));
  };

  const removeAssessment = (idx) => {
    setForm(p => ({ ...p, assessments: p.assessments.filter((_, i) => i !== idx) }));
  };

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([API.get('/teacher/marks'), API.get('/teacher/students')])
      .then(([m, s]) => {
        setRecords(m.data);
        setStudents(s.data);
        setLoading(false);
      });
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = {
      ...form,
      finalExam: form.finalExam === '' ? null : +form.finalExam,
      maxFinal:  +form.maxFinal,
      credits:   +form.credits,
      gradePoint: +form.gradePoint,
      assessments: form.assessments.map(a => ({
        ...a, maxMarks: +a.maxMarks, obtained: a.obtained === '' ? 0 : +a.obtained,
      })),
    };

    try {
      if (editId) {
        await API.put(`/teacher/marks/${editId}`, payload);
        setMsg({ type: 'success', text: '✅ Marks record updated successfully.' });
      } else {
        await API.post('/teacher/marks', payload);
        setMsg({ type: 'success', text: '✅ Marks record added successfully.' });
      }
      setForm(emptyForm);
      setEditId(null);
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to save.' });
    } finally {
      setSubmitting(false);
      setTimeout(() => setMsg({ type: '', text: '' }), 4000);
    }
  };

  const startEdit = (r) => {
    setEditId(r._id);
    setForm({
      studentId:   r.studentId?._id || '',
      subjectCode: r.subjectCode,
      subjectName: r.subjectName,
      finalExam:   r.finalExam ?? '',
      maxFinal:    r.maxFinal || 100,
      grade:       r.grade,
      gradePoint:  r.gradePoint,
      credits:     r.credits,
      assessments: r.assessments?.length
        ? r.assessments.map(a => ({ name: a.name, maxMarks: a.maxMarks, obtained: a.obtained ?? '' }))
        : emptyForm.assessments,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => { setEditId(null); setForm(emptyForm); };

  if (loading) return <div className="spinner" />;

  // Grade → point lookup
  const GRADE_POINTS = { 'S Grade': 10, 'A Grade': 9, 'B Grade': 8, 'C Grade': 7, 'D Grade': 6, 'E Grade': 5, 'F Grade': 0 };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Manage Marks</div>
        <div className="page-subtitle">Enter and edit student internal/external assessment marks</div>
      </div>

      {msg.text && (
        <div className={`alert alert-${msg.type === 'success' ? 'success' : 'error'}`}>{msg.text}</div>
      )}

      {/* ── Form ── */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 15, color: '#0a1931', marginBottom: 16 }}>
          {editId ? '✏️ Edit Marks Record' : '➕ Add Marks Record'}
        </div>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>

            <div className="form-group">
              <label className="form-label">Student *</label>
              <select
                className="form-control form-select"
                value={form.studentId}
                onChange={e => setField('studentId', e.target.value)}
                required disabled={!!editId}
              >
                <option value="">Select student...</option>
                {students.map(s => (
                  <option key={s._id} value={s._id}>{s.name} ({s.userId})</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Subject Code *</label>
              <input
                className="form-control"
                value={form.subjectCode}
                onChange={e => setField('subjectCode', e.target.value.toUpperCase())}
                placeholder="CS101" required disabled={!!editId}
              />
            </div>

            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Subject Name *</label>
              <input
                className="form-control"
                value={form.subjectName}
                onChange={e => setField('subjectName', e.target.value)}
                placeholder="Data Structures" required disabled={!!editId}
              />
            </div>

            {/* Assessments */}
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label" style={{ marginBottom: 8, display: 'block' }}>
                Internal Assessments
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {form.assessments.map((a, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      className="form-control"
                      style={{ flex: 2 }}
                      value={a.name}
                      onChange={e => setAssessment(idx, 'name', e.target.value)}
                      placeholder="CAT-1"
                    />
                    <input
                      className="form-control"
                      style={{ flex: 1 }}
                      type="number" min={0}
                      value={a.maxMarks}
                      onChange={e => setAssessment(idx, 'maxMarks', e.target.value)}
                      placeholder="Max"
                    />
                    <input
                      className="form-control"
                      style={{ flex: 1 }}
                      type="number" min={0}
                      value={a.obtained}
                      onChange={e => setAssessment(idx, 'obtained', e.target.value)}
                      placeholder="Obtained"
                    />
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ flexShrink: 0, padding: '6px 10px' }}
                      onClick={() => removeAssessment(idx)}
                    >✕</button>
                  </div>
                ))}
                <button type="button" className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }} onClick={addAssessment}>
                  + Add Assessment
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Final Exam Marks</label>
              <input
                className="form-control"
                type="number" min={0}
                value={form.finalExam}
                onChange={e => setField('finalExam', e.target.value)}
                placeholder="75"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Max Final Marks</label>
              <input
                className="form-control"
                type="number" min={1}
                value={form.maxFinal}
                onChange={e => setField('maxFinal', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Grade</label>
              <select
                className="form-control form-select"
                value={form.grade}
                onChange={e => {
                  setField('grade', e.target.value);
                  setField('gradePoint', GRADE_POINTS[e.target.value] ?? 0);
                }}
              >
                {Object.keys(GRADE_POINTS).map(g => <option key={g}>{g}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Grade Point (auto from grade)</label>
              <input
                className="form-control"
                type="number" min={0} max={10}
                value={form.gradePoint}
                onChange={e => setField('gradePoint', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Credits *</label>
              <select className="form-control form-select" value={form.credits} onChange={e => setField('credits', +e.target.value)}>
                {[1, 2, 3, 4, 5].map(c => <option key={c} value={c}>{c} Credits</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
            <button className="btn btn-success" type="submit" disabled={submitting}>
              {submitting ? '⏳ Saving...' : editId ? '💾 Update Marks' : '➕ Add Marks'}
            </button>
            {editId && (
              <button className="btn btn-outline" type="button" onClick={cancelEdit}>✕ Cancel</button>
            )}
          </div>
        </form>
      </div>

      {/* ── Records table ── */}
      <div className="card">
        <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 14, color: '#0a1931', marginBottom: 14 }}>
          All Marks Records ({records.length})
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Student</th><th>Subject</th><th>Assessments</th><th>Final</th><th>Grade</th><th>GP</th><th>Credits</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', color: '#94a3b8', padding: 32 }}>No records yet.</td></tr>
              ) : records.map(r => (
                <tr key={r._id} style={{ background: editId === r._id ? '#eff6ff' : '' }}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{r.studentId?.name}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>{r.studentId?.userId}</div>
                  </td>
                  <td>
                    <code style={{ fontSize: 12, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{r.subjectCode}</code>
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{r.subjectName}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {r.assessments?.map(a => (
                        <span key={a.name} style={{ fontSize: 11, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>
                          {a.name}: <b>{a.obtained}/{a.maxMarks}</b>
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>{r.finalExam != null ? `${r.finalExam}/${r.maxFinal}` : '—'}</td>
                  <td>
                    <span className="badge badge-info" style={{ fontSize: 13, fontWeight: 700 }}>{r.grade}</span>
                  </td>
                  <td style={{ fontWeight: 700 }}>{r.gradePoint}</td>
                  <td>{r.credits}</td>
                  <td>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => startEdit(r)}
                      disabled={!!editId && editId !== r._id}
                    >
                      ✏️ Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Router wrapper ────────────────────────────────────────────────────────
export default function TeacherDashboard() {
  return (
    <Routes>
      <Route index              element={<TeacherOverview />} />
      <Route path="students"   element={<StudentList />} />
      <Route path="attendance" element={<AttendanceManager />} />
      <Route path="marks"      element={<MarksManager />} />
    </Routes>
  );
}
