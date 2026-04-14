import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Clock, CheckCircle, XCircle, Edit, MapPin, Mail, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import api from '../services/api';

const CandidateDashboard = () => {
  const { user, updateProfile } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: '', bio: '', skills: '', experience: '',
    education: '', phone: '', location: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchApplications();
    if (user) {
      setProfileForm({
        name: user.name || '',
        bio: user.bio || '',
        skills: (user.skills || []).join(', '),
        experience: user.experience || '',
        education: user.education || '',
        phone: user.phone || '',
        location: user.location || ''
      });
    }
  }, [user]);

  const fetchApplications = async () => {
    try {
      const res = await api.get('/applications/my-applications');
      setApplications(res.data);
    } catch (err) {
      console.error('Error fetching applications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({
        ...profileForm,
        skills: profileForm.skills.split(',').map(s => s.trim()).filter(Boolean)
      });
      setEditingProfile(false);
      setMessage({ type: 'success', text: 'Profile updated successfully' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update profile' });
    }
  };

  const pendingCount = applications.filter(a => a.status === 'pending').length;
  const reviewedCount = applications.filter(a => ['reviewed', 'shortlisted'].includes(a.status)).length;
  const acceptedCount = applications.filter(a => a.status === 'accepted').length;

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  return (
    <div className="dashboard">
      <div className="container">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1>Candidate Dashboard</h1>
            <p>Welcome back, {user?.name}</p>
          </div>
          <Link to="/jobs" className="btn btn-primary">
            <Briefcase size={18} /> Browse Jobs
          </Link>
        </div>

        {message.text && (
          <div className={`alert alert-${message.type}`}>
            {message.text}
            <button onClick={() => setMessage({ type: '', text: '' })} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}>✕</button>
          </div>
        )}

        {/* Stats */}
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon blue"><Briefcase size={22} /></div>
            <div className="stat-value">{applications.length}</div>
            <div className="stat-label">Total Applications</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon amber"><Clock size={22} /></div>
            <div className="stat-value">{pendingCount}</div>
            <div className="stat-label">Pending Review</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green"><CheckCircle size={22} /></div>
            <div className="stat-value">{reviewedCount}</div>
            <div className="stat-label">In Progress</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon pink"><CheckCircle size={22} /></div>
            <div className="stat-value">{acceptedCount}</div>
            <div className="stat-label">Accepted</div>
          </div>
        </div>

        {/* Profile */}
        <div className="dashboard-section">
          <h2 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            My Profile
            <button className="btn btn-sm btn-secondary" onClick={() => setEditingProfile(!editingProfile)}>
              <Edit size={14} /> {editingProfile ? 'Cancel' : 'Edit Profile'}
            </button>
          </h2>

          {editingProfile ? (
            <form onSubmit={handleProfileUpdate}>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    className="form-control"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  className="form-control"
                  value={profileForm.location}
                  onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                  placeholder="City, Country"
                />
              </div>
              <div className="form-group">
                <label>Bio</label>
                <textarea
                  className="form-control"
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  placeholder="Tell us about yourself..."
                  rows={3}
                />
              </div>
              <div className="form-group">
                <label>Skills (comma-separated)</label>
                <input
                  type="text"
                  className="form-control"
                  value={profileForm.skills}
                  onChange={(e) => setProfileForm({ ...profileForm, skills: e.target.value })}
                  placeholder="React, Node.js, Python, etc."
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Experience</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.experience}
                    onChange={(e) => setProfileForm({ ...profileForm, experience: e.target.value })}
                    placeholder="e.g., 3 years in web development"
                  />
                </div>
                <div className="form-group">
                  <label>Education</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.education}
                    onChange={(e) => setProfileForm({ ...profileForm, education: e.target.value })}
                    placeholder="e.g., B.Tech in Computer Science"
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary">Save Profile</button>
            </form>
          ) : (
            <div>
              <div className="profile-header">
                <div className="profile-avatar">
                  {user?.name?.[0]?.toUpperCase() || '?'}
                </div>
                <div className="profile-info">
                  <h2>{user?.name}</h2>
                  <p>
                    <Mail size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {user?.email}
                    {user?.location && (
                      <>
                        {' • '}
                        <MapPin size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        {user?.location}
                      </>
                    )}
                  </p>
                </div>
              </div>

              {user?.bio && (
                <p style={{ color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.6 }}>{user.bio}</p>
              )}

              {user?.skills && user.skills.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <p style={{ fontWeight: 600, marginBottom: 8, fontSize: '0.9rem', color: 'var(--text-muted)' }}>SKILLS</p>
                  <div className="skills-list">
                    {user.skills.map((skill, i) => (
                      <span key={i} className="skill-tag">{skill}</span>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {user?.experience && (
                  <div className="sidebar-info-item">
                    <span className="label">Experience</span>
                    <span className="value">{user.experience}</span>
                  </div>
                )}
                {user?.education && (
                  <div className="sidebar-info-item">
                    <span className="label">Education</span>
                    <span className="value">{user.education}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Applications */}
        <div className="dashboard-section">
          <h2>My Applications</h2>
          {applications.length > 0 ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job Title</th>
                  <th>Company</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Applied</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td>
                      <strong style={{ color: 'var(--text-primary)' }}>
                        {app.job?.title || 'Position Removed'}
                      </strong>
                    </td>
                    <td>{app.job?.company || '—'}</td>
                    <td style={{ textTransform: 'capitalize' }}>{app.job?.type || '—'}</td>
                    <td>
                      <span className={`status-badge ${app.status}`}>{app.status}</span>
                    </td>
                    <td>{new Date(app.appliedAt).toLocaleDateString()}</td>
                    <td>
                      {app.job?._id && (
                        <Link to={`/jobs/${app.job._id}`} className="btn btn-sm btn-secondary">
                          View Job
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <h3>No applications yet</h3>
              <p>Start applying to jobs that match your skills!</p>
              <Link to="/jobs" className="btn btn-primary" style={{ marginTop: 12 }}>
                Browse Jobs
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CandidateDashboard;
