import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapPin, Clock, DollarSign, Building2, Calendar, Users, Briefcase, ArrowLeft, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import api from '../services/api';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      const res = await api.get(`/jobs/${id}`);
      setJob(res.data);
    } catch (err) {
      setError('Job not found or has been removed.');
    } finally {
      setLoading(false);
    }
  };

  const formatSalary = (salary) => {
    if (!salary || (!salary.min && !salary.max)) return 'Competitive';
    const fmt = (n) => `$${n.toLocaleString()}`;
    if (salary.min && salary.max) return `${fmt(salary.min)} - ${fmt(salary.max)}`;
    if (salary.min) return `From ${fmt(salary.min)}`;
    return `Up to ${fmt(salary.max)}`;
  };

  if (loading) return <LoadingSpinner text="Loading job details..." />;

  if (error || !job) {
    return (
      <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
        <div className="empty-state">
          <div className="empty-icon">😕</div>
          <h3>{error || 'Job not found'}</h3>
          <Link to="/jobs" className="btn btn-primary" style={{ marginTop: 16 }}>
            Browse All Jobs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="job-detail">
      <div className="container">
        <button
          onClick={() => navigate(-1)}
          className="btn btn-secondary btn-sm"
          style={{ marginBottom: 24 }}
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div className="job-detail-grid">
          {/* Main Content */}
          <div className="job-detail-main animate-fadeInUp">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
              <div className="job-card-company-icon" style={{ fontSize: '1.4rem' }}>
                {job.company?.[0]?.toUpperCase() || '?'}
              </div>
              <div>
                <h1>{job.title}</h1>
                <p className="job-detail-company">{job.company}</p>
              </div>
            </div>

            <div className="job-detail-meta">
              <span><MapPin size={16} /> {job.location}</span>
              <span><Clock size={16} /> {job.type}</span>
              <span><DollarSign size={16} /> {formatSalary(job.salary)}</span>
              <span><Building2 size={16} /> {job.category}</span>
              <span><Briefcase size={16} /> {job.experience || 'Mid'} level</span>
              <span><Calendar size={16} /> Posted {new Date(job.createdAt).toLocaleDateString()}</span>
            </div>

            {/* Description */}
            <div className="job-detail-section">
              <h2>📋 Job Description</h2>
              <p style={{ whiteSpace: 'pre-line' }}>{job.description}</p>
            </div>

            {/* Requirements */}
            <div className="job-detail-section">
              <h2>✅ Requirements</h2>
              <div style={{ whiteSpace: 'pre-line' }}>
                {job.requirements.split('\n').map((line, i) => (
                  <p key={i} style={{ padding: '2px 0' }}>{line}</p>
                ))}
              </div>
            </div>

            {/* Responsibilities */}
            {job.responsibilities && (
              <div className="job-detail-section">
                <h2>🎯 Responsibilities</h2>
                <div style={{ whiteSpace: 'pre-line' }}>
                  {job.responsibilities.split('\n').map((line, i) => (
                    <p key={i} style={{ padding: '2px 0' }}>{line}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Skills */}
            {job.skills && job.skills.length > 0 && (
              <div className="job-detail-section">
                <h2>🛠️ Skills Required</h2>
                <div className="skills-list" style={{ marginTop: 8 }}>
                  {job.skills.map((skill, i) => (
                    <span key={i} className="skill-tag">{skill}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="job-detail-sidebar">
            <div className="sidebar-card">
              <h3>Job Summary</h3>
              <div className="sidebar-info-item">
                <span className="label">Job Type</span>
                <span className="value" style={{ textTransform: 'capitalize' }}>{job.type}</span>
              </div>
              <div className="sidebar-info-item">
                <span className="label">Category</span>
                <span className="value">{job.category}</span>
              </div>
              <div className="sidebar-info-item">
                <span className="label">Experience</span>
                <span className="value" style={{ textTransform: 'capitalize' }}>{job.experience || 'Mid'}</span>
              </div>
              <div className="sidebar-info-item">
                <span className="label">Salary</span>
                <span className="value">{formatSalary(job.salary)}</span>
              </div>
              <div className="sidebar-info-item">
                <span className="label">Location</span>
                <span className="value">{job.location}</span>
              </div>
              <div className="sidebar-info-item">
                <span className="label">Applications</span>
                <span className="value">{job.applicationsCount || 0}</span>
              </div>
              {job.deadline && (
                <div className="sidebar-info-item">
                  <span className="label">Deadline</span>
                  <span className="value">{new Date(job.deadline).toLocaleDateString()}</span>
                </div>
              )}

              <div style={{ marginTop: 20 }}>
                {user?.role === 'candidate' ? (
                  <Link to={`/apply/${job._id}`} className="btn btn-primary btn-block btn-lg">
                    Apply Now
                  </Link>
                ) : !user ? (
                  <Link to="/login" className="btn btn-primary btn-block btn-lg">
                    Sign In to Apply
                  </Link>
                ) : null}
              </div>
            </div>

            {/* Company Info */}
            {job.employer && (
              <div className="sidebar-card">
                <h3>About the Company</h3>
                <div style={{ marginTop: 8 }}>
                  <p style={{ fontWeight: 600, fontSize: '1.05rem', marginBottom: 8 }}>
                    {job.company}
                  </p>
                  {job.employer.companyDescription && (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: 12 }}>
                      {job.employer.companyDescription}
                    </p>
                  )}
                  {job.employer.location && (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      <MapPin size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      {job.employer.location}
                    </p>
                  )}
                  {job.employer.companyWebsite && (
                    <a
                      href={job.employer.companyWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--primary-400)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 4, marginTop: 8 }}
                    >
                      <ExternalLink size={14} /> Visit Website
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetail;
