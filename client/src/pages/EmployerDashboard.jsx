import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Users, Eye, Plus, Trash2, Edit, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import api from '../services/api';

const EmployerDashboard = () => {
  const { user, updateProfile } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedJob, setExpandedJob] = useState(null);
  const [applications, setApplications] = useState({});
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: '', company: '', companyDescription: '', companyWebsite: '', phone: '', location: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchJobs();
    if (user) {
      setProfileForm({
        name: user.name || '',
        company: user.company || '',
        companyDescription: user.companyDescription || '',
        companyWebsite: user.companyWebsite || '',
        phone: user.phone || '',
        location: user.location || ''
      });
    }
  }, [user]);

  const fetchJobs = async () => {
    try {
      const res = await api.get('/jobs/employer/my-jobs');
      setJobs(res.data);
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async (jobId) => {
    try {
      const res = await api.get(`/applications/job/${jobId}`);
      setApplications(prev => ({ ...prev, [jobId]: res.data }));
    } catch (err) {
      console.error('Error fetching applications:', err);
    }
  };

  const toggleJobExpand = (jobId) => {
    if (expandedJob === jobId) {
      setExpandedJob(null);
    } else {
      setExpandedJob(jobId);
      if (!applications[jobId]) {
        fetchApplications(jobId);
      }
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;
    try {
      await api.delete(`/jobs/${jobId}`);
      setJobs(jobs.filter(j => j._id !== jobId));
      setMessage({ type: 'success', text: 'Job deleted successfully' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to delete job' });
    }
  };

  const handleStatusUpdate = async (appId, status, jobId) => {
    try {
      await api.put(`/applications/${appId}/status`, { status });
      // Refresh applications for this job
      fetchApplications(jobId);
      setMessage({ type: 'success', text: `Application ${status}` });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update status' });
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(profileForm);
      setEditingProfile(false);
      setMessage({ type: 'success', text: 'Profile updated successfully' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update profile' });
    }
  };

  const totalApplications = jobs.reduce((sum, job) => sum + (job.applicationsCount || 0), 0);
  const activeJobs = jobs.filter(j => j.status === 'open').length;

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  return (
    <div className="dashboard">
      <div className="container">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1>Employer Dashboard</h1>
            <p>Welcome back, {user?.name} — {user?.company}</p>
          </div>
          <Link to="/employer/post-job" className="btn btn-primary">
            <Plus size={18} /> Post New Job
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
            <div className="stat-value">{jobs.length}</div>
            <div className="stat-label">Total Jobs Posted</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green"><Eye size={22} /></div>
            <div className="stat-value">{activeJobs}</div>
            <div className="stat-label">Active Listings</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon amber"><Users size={22} /></div>
            <div className="stat-value">{totalApplications}</div>
            <div className="stat-label">Total Applications</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon pink"><Briefcase size={22} /></div>
            <div className="stat-value">{jobs.length - activeJobs}</div>
            <div className="stat-label">Closed Jobs</div>
          </div>
        </div>

        {/* My Jobs */}
        <div className="dashboard-section">
          <h2>My Job Listings</h2>
          {jobs.length > 0 ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job Title</th>
                  <th>Type</th>
                  <th>Applications</th>
                  <th>Status</th>
                  <th>Posted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <>
                    <tr key={job._id}>
                      <td>
                        <strong style={{ color: 'var(--text-primary)' }}>{job.title}</strong>
                        <br />
                        <small style={{ color: 'var(--text-muted)' }}>{job.location}</small>
                      </td>
                      <td style={{ textTransform: 'capitalize' }}>{job.type}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={() => toggleJobExpand(job._id)}
                          style={{ gap: 4 }}
                        >
                          {job.applicationsCount || 0}
                          {expandedJob === job._id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      </td>
                      <td>
                        <span className={`status-badge ${job.status}`}>{job.status}</span>
                      </td>
                      <td>{new Date(job.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <Link to={`/jobs/${job._id}`} className="btn btn-sm btn-secondary" title="View">
                            <Eye size={14} />
                          </Link>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDeleteJob(job._id)}
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {/* Expanded Applications */}
                    {expandedJob === job._id && (
                      <tr key={`${job._id}-apps`}>
                        <td colSpan={6} style={{ padding: 0 }}>
                          <div style={{ padding: '16px 24px', background: 'var(--bg-glass)' }}>
                            <h3 style={{ fontSize: '0.95rem', marginBottom: 12 }}>
                              Applications for {job.title}
                            </h3>
                            {applications[job._id]?.length > 0 ? (
                              <table className="data-table">
                                <thead>
                                  <tr>
                                    <th>Candidate</th>
                                    <th>Email</th>
                                    <th>Resume</th>
                                    <th>Status</th>
                                    <th>Applied</th>
                                    <th>Actions</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {applications[job._id].map((app) => (
                                    <tr key={app._id}>
                                      <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                                        {app.candidate?.name}
                                      </td>
                                      <td>{app.candidate?.email}</td>
                                      <td>
                                        <a
                                          href={`/uploads/${app.resume}`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          style={{ color: 'var(--primary-400)' }}
                                        >
                                          📄 View
                                        </a>
                                      </td>
                                      <td>
                                        <span className={`status-badge ${app.status}`}>{app.status}</span>
                                      </td>
                                      <td>{new Date(app.appliedAt).toLocaleDateString()}</td>
                                      <td>
                                        <select
                                          value={app.status}
                                          onChange={(e) => handleStatusUpdate(app._id, e.target.value, job._id)}
                                          className="form-control"
                                          style={{ padding: '6px 10px', fontSize: '0.8rem', minWidth: 120 }}
                                        >
                                          <option value="pending">Pending</option>
                                          <option value="reviewed">Reviewed</option>
                                          <option value="shortlisted">Shortlisted</option>
                                          <option value="accepted">Accepted</option>
                                          <option value="rejected">Rejected</option>
                                        </select>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            ) : (
                              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                No applications yet for this position.
                              </p>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No jobs posted yet</h3>
              <p>Start by posting your first job listing!</p>
              <Link to="/employer/post-job" className="btn btn-primary" style={{ marginTop: 12 }}>
                <Plus size={16} /> Post a Job
              </Link>
            </div>
          )}
        </div>

        {/* Profile Section */}
        <div className="dashboard-section">
          <h2 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            Company Profile
            <button className="btn btn-sm btn-secondary" onClick={() => setEditingProfile(!editingProfile)}>
              <Edit size={14} /> {editingProfile ? 'Cancel' : 'Edit'}
            </button>
          </h2>

          {editingProfile ? (
            <form onSubmit={handleProfileUpdate}>
              <div className="form-row">
                <div className="form-group">
                  <label>Your Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Company Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={profileForm.company}
                    onChange={(e) => setProfileForm({ ...profileForm, company: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Company Description</label>
                <textarea
                  className="form-control"
                  value={profileForm.companyDescription}
                  onChange={(e) => setProfileForm({ ...profileForm, companyDescription: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Website</label>
                  <input
                    type="url"
                    className="form-control"
                    value={profileForm.companyWebsite}
                    onChange={(e) => setProfileForm({ ...profileForm, companyWebsite: e.target.value })}
                    placeholder="https://"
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
                />
              </div>
              <button type="submit" className="btn btn-primary">Save Changes</button>
            </form>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="sidebar-info-item">
                <span className="label">Name</span>
                <span className="value">{user?.name}</span>
              </div>
              <div className="sidebar-info-item">
                <span className="label">Company</span>
                <span className="value">{user?.company || '—'}</span>
              </div>
              <div className="sidebar-info-item">
                <span className="label">Email</span>
                <span className="value">{user?.email}</span>
              </div>
              <div className="sidebar-info-item">
                <span className="label">Phone</span>
                <span className="value">{user?.phone || '—'}</span>
              </div>
              <div className="sidebar-info-item">
                <span className="label">Location</span>
                <span className="value">{user?.location || '—'}</span>
              </div>
              <div className="sidebar-info-item">
                <span className="label">Website</span>
                <span className="value">{user?.companyWebsite || '—'}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployerDashboard;
