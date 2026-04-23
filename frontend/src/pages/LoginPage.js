import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEMO_CREDS = {
  Student:  { id: '21BCE1234', pw: 'Student@123' },
  Employee: { id: 'EMP001',    pw: 'Teacher@123' },
  Parent:   { id: 'parent123', pw: 'Parent@123' },
  Alumni:   { id: 'alumni123', pw: 'Alumni@123' },
};

export default function LoginPage() {
  const [showModal, setShowModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState('Student');
  
  const [userId, setUserId]     = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleOpenModal = (role) => {
    setSelectedRole(role);
    setUserId(DEMO_CREDS[role]?.id || '');
    setPassword(DEMO_CREDS[role]?.pw || '');
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(userId.trim(), password);
      // For demo, if they logged in with Parent/Alumni which don't exist, it might fail.
      navigate(`/${user.role}`, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#ecf0f5', paddingBottom: 40 }}>
      {/* Header */}
      <header className="landing-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
          <div style={{ width: 45, height: 45, border: '2px solid #fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>🏛️</div>
          <div style={{ lineHeight: 1.1 }}>
            <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: 1, fontFamily: 'Times New Roman, serif' }}>VIT-AP</div>
            <div style={{ fontSize: 13, letterSpacing: 2 }}>UNIVERSITY</div>
          </div>
        </div>
      </header>

      {/* Main Titles */}
      <div className="landing-title">
        <h2>VTOP translates to "VIT on TOP"</h2>
        <p>A digital initiative by the institute facilitating Faculty, Staff, Students, Parents and Alumni to access and process Academics, Research, Supporting services at one common platform.</p>
      </div>

      {/* Role Cards */}
      <div className="role-cards-container">
        <div className="role-card">
          <div className="role-card-icon">🎓</div>
          <div className="role-card-title">Student</div>
          <button className="role-card-btn btn-student" onClick={() => handleOpenModal('Student')}>➜</button>
        </div>
        <div className="role-card">
          <div className="role-card-icon">👨‍🏫</div>
          <div className="role-card-title">Employee</div>
          <button className="role-card-btn btn-employee" onClick={() => handleOpenModal('Employee')}>➜</button>
        </div>
        <div className="role-card">
          <div className="role-card-icon">👨‍👩‍👧</div>
          <div className="role-card-title">Parent</div>
          <button className="role-card-btn btn-parent" onClick={() => handleOpenModal('Parent')}>➜</button>
        </div>
        <div className="role-card">
          <div className="role-card-icon">🏅</div>
          <div className="role-card-title">Alumni</div>
          <button className="role-card-btn btn-alumni" onClick={() => handleOpenModal('Alumni')}>➜</button>
        </div>
      </div>

      {/* Info Sections */}
      <div className="spotlight-section">
        {/* University Info */}
        <div className="spotlight-panel" style={{ flex: 1.5 }}>
          <div className="spotlight-header" style={{ color: '#5a0c1a' }}>Vellore Institute of Technology- Andhra Pradesh (VIT-AP University), India</div>
          <div className="spotlight-content">
            <div className="spotlight-item">VIT-AP University: Ranked No. #1 In Emerging Private Universities In India (Outlook University Rankings-2022, 2023 & 2024)</div>
            <div className="spotlight-item">VIT-AP University recognized for its excellence in providing Outcome Based Education (OBE) and Ranked in the Diamond Band (A+) Category in the OBE-2023 R-World Institutional Ranking (WIR)</div>
            <div className="spotlight-item">VIT-AP University has been recognized as the Host Institute (HI) for the implementation of the Innovation and Incubation Schemes under the Ministry of Micro, Small & Medium Enterprises (MSME), Government of India.</div>
            <div className="spotlight-item">VIT-AP TBI Foundation (VTBIF) has been successfully incorporated as a Section-8 Company, with the Ministry of Corporate Affairs (MCA), Government of India.</div>
            <div className="spotlight-item">VIT-AP University faculty members are in the world's Top 2% Scientists list in the year 2022 as per the survey conducted by Stanford University and Elsevier.</div>
          </div>
        </div>

        {/* Spotlight Info */}
        <div className="spotlight-panel" style={{ flex: 1 }}>
          <div className="spotlight-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Spotlight</span>
            <span style={{ fontSize: 11, cursor: 'pointer', color: '#c82333' }}>More ...</span>
          </div>
          <div className="spotlight-content">
            <div className="spotlight-news" style={{ fontWeight: 600, textDecoration: 'underline' }}>TRANSCRIPTS FOR VIT-AP ALUMNI STUDENTS - REG</div>
          </div>
        </div>
      </div>

      {/* Login Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{selectedRole} Login</div>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {error && <div className="alert alert-error">{error}</div>}
              
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">User ID</label>
                  <input
                    className="form-control"
                    value={userId}
                    onChange={e => setUserId(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input
                    className="form-control"
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                  />
                </div>
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={loading}
                  style={{ width: '100%', justifyContent: 'center', marginTop: 10 }}
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
