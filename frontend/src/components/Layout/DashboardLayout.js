// components/Layout/DashboardLayout.js
// Collapsible sidebar + sticky top navigation bar — shared across all roles
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// ── Tiny inline SVG icon renderer ─────────────────────────────────────────
const Icon = ({ path, size = 18 }) => (
  <svg
    width={size} height={size}
    viewBox="0 0 24 24"
    fill="none" stroke="currentColor"
    strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
    style={{ flexShrink: 0 }}
  >
    <path d={path} />
  </svg>
);

// SVG path data for every icon used in navigation
const PATHS = {
  dashboard:  'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2zM9 22V12h6v10',
  profile:    'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z',
  marks:      'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  attendance: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M12 12v4M10 14h4',
  timetable:  'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  users:      'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75',
  addUser:    'M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M8.5 11a4 4 0 100-8 4 4 0 000 8zM20 8v6M23 11h-6',
  logout:     'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9',
  menu:       'M3 12h18M3 6h18M3 18h18',
  home:       'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2zM9 22V12h6v10',
  print:      'M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6z',
  star:       'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  chevronD:   'M6 9l6 6 6-6',
};

// Role → nav items configuration
// Cleaned up to only include working routes
const NAV_CONFIG = {
  admin: [
    { label: 'Dashboard',  path: '/admin',        icon: 'dashboard', exact: true },
    { label: 'All Users',  path: '/admin/users',  icon: 'users'                  },
    { label: 'Add User',   path: '/admin/add',    icon: 'addUser'                },
  ],
  student: [
    { label: 'Dashboard Overview',       path: '/student',            icon: 'dashboard', exact: true },
    { label: 'My Profile',               path: '/student/profile',    icon: 'profile' },
    { label: 'Time Table',               path: '/student/timetable',  icon: 'timetable' },
    { label: 'Class Attendance',         path: '/student/attendance', icon: 'attendance' },
    { label: 'Marks View',               path: '/student/marks',      icon: 'marks' },
    { label: 'Result - Grade View',      path: '/student/grades',     icon: 'star' },
  ],
  teacher: [
    { label: 'Dashboard',  path: '/teacher',              icon: 'dashboard', exact: true },
    { label: 'Students',   path: '/teacher/students',     icon: 'users'                  },
    { label: 'Attendance', path: '/teacher/attendance',   icon: 'attendance'             },
    { label: 'Marks',      path: '/teacher/marks',        icon: 'marks'                  },
  ],
};

export default function DashboardLayout({ children }) {
  const { user, logout }     = useAuth();
  const navigate             = useNavigate();
  const location             = useLocation();
  const [open, setOpen]      = useState(true);   // sidebar open/collapsed

  const navItems  = NAV_CONFIG[user?.role] || [];

  const isActive = (item) => {
    if (item.path === '#') return false;
    return item.exact
      ? location.pathname === item.path
      : location.pathname.startsWith(item.path);
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="layout">
      {/* ════════════════════════════════════════
          SIDEBAR
      ════════════════════════════════════════ */}
      <nav className={`sidebar${open ? '' : ' collapsed'}`}>

        {/* Sidebar Header spacing (matches topnav height) */}
        <div style={{ height: 58, flexShrink: 0, borderBottom: '1px solid #e2e8f0', background: '#f1f5f9' }} />

        {/* Nav links */}
        <div className="sidebar-nav">
          {navItems.map((item, idx) => (
            <button
              key={idx}
              className={`nav-item${isActive(item) ? ' active' : ''}`}
              onClick={() => {
                if (item.path !== '#') navigate(item.path);
              }}
            >
              <div className="nav-item-icon">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle></svg>
              </div>
              {item.label}
            </button>
          ))}
        </div>

        {/* Footer: logout */}
        <div style={{ padding: '16px', borderTop: '1px solid #e2e8f0' }}>
          <button
            className="btn btn-outline"
            onClick={handleLogout}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            <Icon path={PATHS.logout} size={14} />
            Sign Out
          </button>
        </div>
      </nav>

      {/* ════════════════════════════════════════
          MAIN CONTENT AREA
      ════════════════════════════════════════ */}
      <div className={`main-area${open ? '' : ' expanded'}`}>

        {/* ── Top Navigation Bar ── */}
        <header className="topnav">
          <div className="topnav-left">
            {/* Hamburger */}
            <button className="hamburger" onClick={() => setOpen(!open)}>
              <Icon path={PATHS.menu} size={24} />
            </button>

            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, border: '1px solid #fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🏛️</div>
              <div style={{ lineHeight: 1.1 }}>
                <div style={{ fontSize: 20, fontWeight: 700, fontFamily: 'Times New Roman, serif' }}>VIT-AP</div>
                <div style={{ fontSize: 10, letterSpacing: 1 }}>UNIVERSITY</div>
              </div>
            </div>

            {/* Icons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 15, marginLeft: 20 }}>
              <button className="topnav-icon"><Icon path={PATHS.home} size={20} /></button>
              <button className="topnav-icon"><Icon path={PATHS.print} size={20} /></button>
              <button className="topnav-icon"><Icon path={PATHS.star} size={20} /></button>
              
              {/* Quick Links */}
              <div className="quick-links">
                Quick Links
                <Icon path={PATHS.chevronD} size={14} />
              </div>
            </div>
          </div>

          <div className="topnav-right">
            {/* User Profile */}
            <div className="user-chip">
              <div className="user-avatar">
                <Icon path={PATHS.profile} size={20} />
              </div>
              <span>{user?.userId} ({user?.role?.toUpperCase()})</span>
              <Icon path={PATHS.chevronD} size={14} />
            </div>
          </div>
        </header>

        {/* ── Spotlight bar below header ── */}
        <div style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '10px 24px', fontSize: 18, fontWeight: 400, color: '#333' }}>
          Spotlight
        </div>
        <div style={{ padding: '15px 24px', background: '#fff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ background: '#00bcd4', color: '#fff', padding: '2px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>COE</span>
            <span style={{ color: '#dc3545', fontSize: 14 }}>⚡</span>
            <span style={{ fontSize: 13, color: '#333' }}>Student Online Quiz URL 1 / Online Assessment Link 1</span>
          </div>
        </div>

        {/* ── Page content (role-specific dashboard) ── */}
        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}
