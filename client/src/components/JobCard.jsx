import { useNavigate } from 'react-router-dom';
import { MapPin, Clock, DollarSign, Building2 } from 'lucide-react';

const JobCard = ({ job }) => {
  const navigate = useNavigate();

  const formatSalary = (salary) => {
    if (!salary || (!salary.min && !salary.max)) return 'Competitive';
    const fmt = (n) => n >= 1000 ? `${(n / 1000).toFixed(0)}K` : n;
    if (salary.min && salary.max) return `$${fmt(salary.min)} - $${fmt(salary.max)}`;
    if (salary.min) return `From $${fmt(salary.min)}`;
    return `Up to $${fmt(salary.max)}`;
  };

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return '1 day ago';
    if (days < 30) return `${days} days ago`;
    return `${Math.floor(days / 30)} months ago`;
  };

  const getCompanyInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div className="job-card animate-fadeInUp" onClick={() => navigate(`/jobs/${job._id}`)}>
      <div className="job-card-header">
        <div className="job-card-company-icon">
          {getCompanyInitials(job.company)}
        </div>
        {job.featured && <span className="job-card-featured">⭐ Featured</span>}
      </div>

      <h3>{job.title}</h3>
      <p className="company-name">{job.company}</p>

      <div className="job-card-meta">
        <span><MapPin size={14} /> {job.location}</span>
        <span><Clock size={14} /> {job.type}</span>
        <span><Building2 size={14} /> {job.category}</span>
      </div>

      {job.skills && job.skills.length > 0 && (
        <div className="job-card-tags">
          {job.skills.slice(0, 4).map((skill, i) => (
            <span key={i} className="tag">{skill}</span>
          ))}
          {job.skills.length > 4 && (
            <span className="tag">+{job.skills.length - 4}</span>
          )}
        </div>
      )}

      <div className="job-card-footer">
        <span className="job-card-salary">
          <DollarSign size={14} style={{ verticalAlign: 'middle' }} />
          {formatSalary(job.salary)}
        </span>
        <span className="job-card-date">{timeAgo(job.createdAt)}</span>
      </div>
    </div>
  );
};

export default JobCard;
