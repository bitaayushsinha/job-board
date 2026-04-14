import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const PostJob = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    requirements: '',
    responsibilities: '',
    location: '',
    type: 'full-time',
    category: 'Technology',
    experience: 'mid',
    skills: '',
    salaryMin: '',
    salaryMax: '',
    deadline: '',
    featured: false
  });

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const jobData = {
        title: form.title,
        description: form.description,
        requirements: form.requirements,
        responsibilities: form.responsibilities,
        location: form.location,
        type: form.type,
        category: form.category,
        experience: form.experience,
        company: user?.company || '',
        featured: form.featured,
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
        salary: {
          min: form.salaryMin ? parseInt(form.salaryMin) : undefined,
          max: form.salaryMax ? parseInt(form.salaryMax) : undefined
        },
        ...(form.deadline && { deadline: form.deadline })
      };

      await api.post('/jobs', jobData);
      navigate('/employer/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to create job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="apply-page" style={{ maxWidth: 800 }}>
      <div className="container">
        <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm" style={{ marginBottom: 24 }}>
          <ArrowLeft size={16} /> Back
        </button>

        <div className="apply-card animate-fadeInUp">
          <h1>Post a New Job</h1>
          <p className="apply-subtitle">Fill in the details to create a job listing</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="title">Job Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                className="form-control"
                placeholder="e.g., Senior React Developer"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="type">Job Type *</label>
                <select id="type" name="type" className="form-control" value={form.type} onChange={handleChange}>
                  <option value="full-time">Full Time</option>
                  <option value="part-time">Part Time</option>
                  <option value="contract">Contract</option>
                  <option value="remote">Remote</option>
                  <option value="internship">Internship</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="category">Category *</label>
                <select id="category" name="category" className="form-control" value={form.category} onChange={handleChange}>
                  <option value="Technology">Technology</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Design">Design</option>
                  <option value="Sales">Sales</option>
                  <option value="Finance">Finance</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Education">Education</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Human Resources">Human Resources</option>
                  <option value="Customer Service">Customer Service</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="location">Location *</label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  className="form-control"
                  placeholder="e.g., New York, NY"
                  value={form.location}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="experience">Experience Level</label>
                <select id="experience" name="experience" className="form-control" value={form.experience} onChange={handleChange}>
                  <option value="entry">Entry Level</option>
                  <option value="mid">Mid Level</option>
                  <option value="senior">Senior Level</option>
                  <option value="lead">Lead</option>
                  <option value="executive">Executive</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="salaryMin">Min Salary (USD)</label>
                <input
                  type="number"
                  id="salaryMin"
                  name="salaryMin"
                  className="form-control"
                  placeholder="e.g., 60000"
                  value={form.salaryMin}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label htmlFor="salaryMax">Max Salary (USD)</label>
                <input
                  type="number"
                  id="salaryMax"
                  name="salaryMax"
                  className="form-control"
                  placeholder="e.g., 120000"
                  value={form.salaryMax}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="skills">Skills (comma-separated)</label>
              <input
                type="text"
                id="skills"
                name="skills"
                className="form-control"
                placeholder="e.g., React, Node.js, TypeScript, MongoDB"
                value={form.skills}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Job Description *</label>
              <textarea
                id="description"
                name="description"
                className="form-control"
                placeholder="Describe the role, team, and what makes this opportunity exciting..."
                value={form.description}
                onChange={handleChange}
                required
                rows={5}
              />
            </div>

            <div className="form-group">
              <label htmlFor="requirements">Requirements *</label>
              <textarea
                id="requirements"
                name="requirements"
                className="form-control"
                placeholder="List the qualifications and experience needed (one per line)..."
                value={form.requirements}
                onChange={handleChange}
                required
                rows={4}
              />
            </div>

            <div className="form-group">
              <label htmlFor="responsibilities">Responsibilities</label>
              <textarea
                id="responsibilities"
                name="responsibilities"
                className="form-control"
                placeholder="List the key responsibilities (one per line)..."
                value={form.responsibilities}
                onChange={handleChange}
                rows={4}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="deadline">Application Deadline</label>
                <input
                  type="date"
                  id="deadline"
                  name="deadline"
                  className="form-control"
                  value={form.deadline}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group" style={{ display: 'flex', alignItems: 'center', paddingTop: 28 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginBottom: 0 }}>
                  <input
                    type="checkbox"
                    name="featured"
                    checked={form.featured}
                    onChange={handleChange}
                    style={{ width: 20, height: 20, accentColor: 'var(--primary-500)' }}
                  />
                  Mark as Featured ⭐
                </label>
              </div>
            </div>

            <div style={{ marginTop: 24 }}>
              <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
                {loading ? (
                  <>
                    <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Send size={18} /> Publish Job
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

export default PostJob;
