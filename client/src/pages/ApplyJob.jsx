import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Upload, Send, ArrowLeft, FileText, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import api from '../services/api';

const ApplyJob = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [resume, setResume] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');

  useEffect(() => {
    fetchJob();
  }, [jobId]);

  const fetchJob = async () => {
    try {
      const res = await api.get(`/jobs/${jobId}`);
      setJob(res.data);
    } catch (err) {
      setError('Job not found');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      const allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowed.includes(file.type)) {
        setError('Only PDF, DOC, and DOCX files are allowed');
        return;
      }
      setResume(file);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!resume) {
      setError('Please upload your resume');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('resume', resume);
      formData.append('coverLetter', coverLetter);

      await api.post(`/applications/${jobId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading..." />;

  if (submitted) {
    return (
      <div className="apply-page">
        <div className="container">
          <div className="apply-card animate-fadeInUp" style={{ textAlign: 'center', padding: '60px 40px' }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'rgba(34, 197, 94, 0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 24px'
            }}>
              <CheckCircle size={40} style={{ color: 'var(--success-500)' }} />
            </div>
            <h1 style={{ marginBottom: 12 }}>Application Submitted!</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', marginBottom: 8 }}>
              Your application for <strong>{job?.title}</strong> at <strong>{job?.company}</strong> has been submitted successfully.
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 32 }}>
              You'll receive an email confirmation shortly. The employer will review your application.
            </p>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/candidate/dashboard" className="btn btn-primary">
                View My Applications
              </Link>
              <Link to="/jobs" className="btn btn-secondary">
                Browse More Jobs
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="apply-page">
      <div className="container">
        <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm" style={{ marginBottom: 24 }}>
          <ArrowLeft size={16} /> Back
        </button>

        <div className="apply-card animate-fadeInUp">
          <h1>Apply for this Position</h1>
          <p className="apply-subtitle">
            <strong>{job?.title}</strong> at {job?.company} — {job?.location}
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {/* Applicant Info (read-only) */}
            <div className="form-row">
              <div className="form-group">
                <label>Your Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={user?.name || ''}
                  disabled
                  style={{ opacity: 0.7 }}
                />
              </div>
              <div className="form-group">
                <label>Your Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={user?.email || ''}
                  disabled
                  style={{ opacity: 0.7 }}
                />
              </div>
            </div>

            {/* Resume Upload */}
            <div className="form-group">
              <label>Resume / CV *</label>
              <div className={`file-upload ${resume ? 'has-file' : ''}`}>
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx"
                  id="resume-upload"
                />
                <div className="file-upload-icon">
                  {resume ? <FileText size={40} /> : <Upload size={40} />}
                </div>
                {resume ? (
                  <>
                    <p>File selected:</p>
                    <p className="file-name">{resume.name}</p>
                  </>
                ) : (
                  <>
                    <p><strong>Click or drag</strong> to upload your resume</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                      PDF, DOC, DOCX — Max 5MB
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Cover Letter */}
            <div className="form-group">
              <label htmlFor="coverLetter">Cover Letter (Optional)</label>
              <textarea
                id="coverLetter"
                className="form-control"
                placeholder="Write a brief cover letter explaining why you're a great fit for this role..."
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={6}
                maxLength={2000}
              />
              <small style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                {coverLetter.length}/2000 characters
              </small>
            </div>

            <div style={{ marginTop: 24 }}>
              <button
                type="submit"
                className="btn btn-primary btn-lg btn-block"
                disabled={submitting || !resume}
                id="submit-application"
              >
                {submitting ? (
                  <>
                    <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send size={18} /> Submit Application
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ApplyJob;
