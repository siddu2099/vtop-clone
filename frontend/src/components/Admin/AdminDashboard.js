// components/Admin/AdminDashboard.js
// Admin can: view all users, create students/teachers, delete users
import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import API from '../../utils/api';

// ── Reusable stat card ────────────────────────────────────────────────────
const StatCard = ({ label, value, bg, stroke, onClick }) => (
  <div className="stat-card" style={{ cursor: onClick ? 'pointer' : 'default' }} onClick={onClick}>
    <div className="stat-icon" style={{ background: bg }}>
      <svg viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={22} height={22}>
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
      </svg>
    </div>
    <div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  </div>
);

// ── Overview (root /admin) ────────────────────────────────────────────────
function AdminOverview() {
  const [users, setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/admin/users').then(r => { setUsers(r.data); setLoading(false); });
  }, []);

  if (loading) return <div className="spinner" />;

  const counts = {
    total:   users.length,
    students: users.filter(u => u.role === 'student').length,
    teachers: users.filter(u => u.role === 'teacher').length,
  };

  // Latest 5 users
  const recent = [...users].slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Admin Dashboard</div>
        <div className="page-subtitle">System overview — VIT-AP VTOP</div>
      </div>

      <div className="stats-grid">
        <StatCard label="Total Users"   value={counts.total}    bg="#dbeafe" stroke="#1565c0" onClick={() => navigate('/admin/users')} />
        <StatCard label="Students"      value={counts.students} bg="#dcfce7" stroke="#16a34a" onClick={() => navigate('/admin/users')} />
        <StatCard label="Teachers"      value={counts.teachers} bg="#fef3c7" stroke="#d97706" onClick={() => navigate('/admin/users')} />
      </div>

      {/* Quick actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 22 }}>
        {[
          { emoji: '👥', label: 'Manage All Users',  sub: 'View, filter and delete registered users', path: '/admin/users',  color: '#dbeafe' },
          { emoji: '➕', label: 'Create New Account', sub: 'Add a student or teacher account',         path: '/admin/add',    color: '#dcfce7' },
        ].map(c => (
          <div
            key={c.path} className="card"
            style={{ cursor: 'pointer', borderTop: `3px solid`, borderColor: c.color === '#dbeafe' ? '#1565c0' : '#16a34a' }}
            onClick={() => navigate(c.path)}
          >
            <div style={{ fontSize: 28, marginBottom: 10 }}>{c.emoji}</div>
            <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 15, color: '#0a1931', marginBottom: 4 }}>{c.label}</div>
            <p style={{ color: '#64748b', fontSize: 13 }}>{c.sub}</p>
          </div>
        ))}
      </div>

      {/* Recent users table */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 15, color: '#0a1931' }}>Recently Added Users</div>
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/admin/users')}>View All</button>
        </div>
        <table className="table">
          <thead>
            <tr><th>User ID</th><th>Name</th><th>Role</th><th>Department</th><th>Joined</th></tr>
          </thead>
          <tbody>
            {recent.map(u => (
              <tr key={u._id}>
                <td><code style={{ fontSize: 12, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{u.userId}</code></td>
                <td style={{ fontWeight: 500 }}>{u.name}</td>
                <td>
                  <span className={`badge badge-${u.role === 'student' ? 'success' : u.role === 'teacher' ? 'info' : 'warning'}`}>
                    {u.role}
                  </span>
                </td>
                <td style={{ color: '#64748b' }}>{u.department || '—'}</td>
                <td style={{ color: '#94a3b8', fontSize: 12 }}>{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Full user list with filters + delete ──────────────────────────────────
function UserList() {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('all');
  const [search, setSearch]   = useState('');
  const [deleting, setDeleting] = useState(null);  // id being deleted
  const navigate = useNavigate();

  const load = useCallback(() => {
    API.get('/admin/users').then(r => { setUsers(r.data); setLoading(false); });
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await API.delete(`/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(null);
    }
  };

  // Apply role filter then search filter
  const visible = users
    .filter(u => filter === 'all' || u.role === filter)
    .filter(u =>
      search === '' ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.userId.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    );

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div className="page-title">All Users</div>
            <div className="page-subtitle">{users.length} total registered users</div>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/admin/add')}>
            ➕ Add User
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total',    value: users.length,                                    bg: '#f1f5f9', stroke: '#475569' },
          { label: 'Students', value: users.filter(u => u.role === 'student').length,  bg: '#dcfce7', stroke: '#16a34a' },
          { label: 'Teachers', value: users.filter(u => u.role === 'teacher').length,  bg: '#fef3c7', stroke: '#d97706' },
          { label: 'Admins',   value: users.filter(u => u.role === 'admin').length,    bg: '#ede9fe', stroke: '#7c3aed' },
        ].map(s => (
          <StatCard key={s.label} label={s.label} value={s.value} bg={s.bg} stroke={s.stroke} />
        ))}
      </div>

      <div className="card">
        {/* Filters */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {['all', 'student', 'teacher', 'admin'].map(r => (
              <button
                key={r}
                className={`btn btn-sm ${filter === r ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFilter(r)}
              >
                {r.charAt(0).toUpperCase() + r.slice(1)}{r === 'all' ? 's' : 's'}
              </button>
            ))}
          </div>
          <input
            className="form-control"
            style={{ maxWidth: 260, marginLeft: 'auto' }}
            placeholder="Search by name, ID or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>User ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Joined</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', color: '#94a3b8', padding: 32 }}>No users found</td></tr>
              ) : visible.map((u, i) => (
                <tr key={u._id}>
                  <td style={{ color: '#94a3b8', fontSize: 12 }}>{i + 1}</td>
                  <td>
                    <code style={{ fontSize: 12, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>
                      {u.userId}
                    </code>
                  </td>
                  <td style={{ fontWeight: 500 }}>{u.name}</td>
                  <td style={{ color: '#64748b', fontSize: 12 }}>{u.email}</td>
                  <td>
                    <span className={`badge badge-${u.role === 'student' ? 'success' : u.role === 'teacher' ? 'info' : 'warning'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ color: '#64748b', fontSize: 12 }}>{u.department || '—'}</td>
                  <td style={{ color: '#94a3b8', fontSize: 12 }}>
                    {new Date(u.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td>
                    {u.role !== 'admin' ? (
                      <button
                        className="btn btn-danger btn-sm"
                        disabled={deleting === u._id}
                        onClick={() => handleDelete(u._id, u.name)}
                      >
                        {deleting === u._id ? '...' : 'Delete'}
                      </button>
                    ) : (
                      <span style={{ fontSize: 11, color: '#94a3b8' }}>Protected</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: 12, fontSize: 12, color: '#94a3b8' }}>
          Showing {visible.length} of {users.length} users
        </div>
      </div>
    </div>
  );
}

// ── Create user form ──────────────────────────────────────────────────────
function AddUser() {
  const navigate = useNavigate();
  const [role, setRole] = useState('student');
  const [form, setForm] = useState({
    userId: '', name: '', email: '', password: '',
    department: '', program: 'B.Tech', semester: 1, section: '',
    dateOfBirth: '', phone: '', bloodGroup: '', fatherName: '', address: '',
    designation: '', specialization: '',
  });
  const [msg, setMsg]     = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: '', text: '' });
    try {
      await API.post('/admin/users', { ...form, role });
      setMsg({
        type: 'success',
        text: `✅ ${role.charAt(0).toUpperCase() + role.slice(1)} "${form.name}" created! Login: ${form.userId} / ${form.password}`,
      });
      // Reset name/id/email/password but keep dept etc. for bulk entry convenience
      setForm(p => ({ ...p, userId: '', name: '', email: '', password: '' }));
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to create user' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div className="page-title">Create New User</div>
            <div className="page-subtitle">
              🔒 Admin-only — no public registration allowed
            </div>
          </div>
          <button className="btn btn-outline" onClick={() => navigate('/admin/users')}>
            ← Back to Users
          </button>
        </div>
      </div>

      {msg.text && (
        <div className={`alert alert-${msg.type === 'success' ? 'success' : 'error'}`}>
          {msg.text}
        </div>
      )}

      <div className="card" style={{ maxWidth: 680 }}>
        {/* Role selector tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 22 }}>
          {['student', 'teacher'].map(r => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              style={{
                flex: 1, padding: '10px', borderRadius: 8, border: '2px solid',
                borderColor: role === r ? '#1565c0' : '#e2e8f0',
                background: role === r ? '#dbeafe' : '#fff',
                color: role === r ? '#1565c0' : '#64748b',
                fontWeight: 600, fontSize: 14, cursor: 'pointer',
                transition: 'all .15s',
              }}
            >
              {r === 'student' ? '🎓 Student' : '📚 Teacher'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>

            {/* Common fields */}
            <div className="form-group">
              <label className="form-label">
                {role === 'student' ? 'Registration No.' : 'Employee ID'} *
              </label>
              <input
                className="form-control"
                value={form.userId}
                onChange={e => set('userId', e.target.value)}
                placeholder={role === 'student' ? '21BCE1234' : 'EMP003'}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                className="form-control"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                placeholder={role === 'student' ? 'Arjun Reddy' : 'Dr. Priya Sharma'}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input
                className="form-control"
                type="email"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                placeholder="user@vitap.ac.in"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password *</label>
              <input
                className="form-control"
                value={form.password}
                onChange={e => set('password', e.target.value)}
                placeholder="Min 6 characters"
                required
                minLength={6}
              />
            </div>

            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Department</label>
              <input
                className="form-control"
                value={form.department}
                onChange={e => set('department', e.target.value)}
                placeholder="Computer Science & Engineering"
              />
            </div>

            {/* ── Student-only fields ── */}
            {role === 'student' && (
              <>
                <div className="form-group">
                  <label className="form-label">Program</label>
                  <select className="form-control form-select" value={form.program} onChange={e => set('program', e.target.value)}>
                    {['B.Tech', 'M.Tech', 'MCA', 'MBA', 'PhD'].map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Semester</label>
                  <select className="form-control form-select" value={form.semester} onChange={e => set('semester', +e.target.value)}>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Section</label>
                  <input className="form-control" value={form.section} onChange={e => set('section', e.target.value)} placeholder="CS-A" />
                </div>

                <div className="form-group">
                  <label className="form-label">Date of Birth</label>
                  <input className="form-control" type="date" value={form.dateOfBirth} onChange={e => set('dateOfBirth', e.target.value)} />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-control" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="9876543210" />
                </div>

                <div className="form-group">
                  <label className="form-label">Blood Group</label>
                  <select className="form-control form-select" value={form.bloodGroup} onChange={e => set('bloodGroup', e.target.value)}>
                    {['', 'A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−'].map(b => <option key={b}>{b}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Father's Name</label>
                  <input className="form-control" value={form.fatherName} onChange={e => set('fatherName', e.target.value)} placeholder="Venkat Reddy" />
                </div>

                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label className="form-label">Address</label>
                  <textarea className="form-control" value={form.address} onChange={e => set('address', e.target.value)} placeholder="Full residential address" rows={2} style={{ resize: 'vertical' }} />
                </div>
              </>
            )}

            {/* ── Teacher-only fields ── */}
            {role === 'teacher' && (
              <>
                <div className="form-group">
                  <label className="form-label">Designation</label>
                  <select className="form-control form-select" value={form.designation} onChange={e => set('designation', e.target.value)}>
                    {['', 'Assistant Professor', 'Associate Professor', 'Professor', 'HOD', 'Dean'].map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Specialization</label>
                  <input className="form-control" value={form.specialization} onChange={e => set('specialization', e.target.value)} placeholder="Machine Learning" />
                </div>
              </>
            )}
          </div>

          {/* Submit */}
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading
                ? '⏳ Creating...'
                : `➕ Create ${role.charAt(0).toUpperCase() + role.slice(1)}`
              }
            </button>
            <button className="btn btn-outline" type="button" onClick={() => navigate('/admin/users')}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Router wrapper ────────────────────────────────────────────────────────
export default function AdminDashboard() {
  return (
    <Routes>
      <Route index        element={<AdminOverview />} />
      <Route path="users" element={<UserList />} />
      <Route path="add"   element={<AddUser />} />
    </Routes>
  );
}
