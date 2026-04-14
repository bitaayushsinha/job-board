import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Rocket, Users, Building2, TrendingUp, Laptop, Palette, BarChart3, Heart, GraduationCap, Wrench, Headphones, ArrowRight } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import JobCard from '../components/JobCard';
import LoadingSpinner from '../components/LoadingSpinner';
import api from '../services/api';

const categories = [
  { name: 'Technology', icon: '💻', count: 0 },
  { name: 'Marketing', icon: '📈', count: 0 },
  { name: 'Design', icon: '🎨', count: 0 },
  { name: 'Sales', icon: '🤝', count: 0 },
  { name: 'Finance', icon: '💰', count: 0 },
  { name: 'Healthcare', icon: '🏥', count: 0 },
  { name: 'Education', icon: '🎓', count: 0 },
  { name: 'Engineering', icon: '⚙️', count: 0 },
];

const Home = () => {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ jobs: 0, companies: 0, candidates: 0 });

  useEffect(() => {
    fetchFeaturedJobs();
  }, []);

  const fetchFeaturedJobs = async () => {
    try {
      const res = await api.get('/jobs/featured');
      setFeaturedJobs(res.data);

      // Get some stats
      const jobsRes = await api.get('/jobs?limit=1');
      setStats({
        jobs: jobsRes.data.total || featuredJobs.length,
        companies: 150,
        candidates: 2400
      });
    } catch (err) {
      console.error('Failed to fetch featured jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge">
              <Rocket size={16} />
              #1 Job Platform for Professionals
            </div>
            <h1>
              Find Your <span className="gradient-text">Dream Job</span><br />
              Start Your Journey
            </h1>
            <p>
              Discover thousands of job opportunities from top companies worldwide.
              Whether you're a seasoned professional or just starting out, your next
              career move is here.
            </p>

            <SearchBar />

            <div className="hero-stats">
              <div className="hero-stat">
                <div className="stat-number">{stats.jobs > 0 ? `${stats.jobs}+` : '1,200+'}</div>
                <div className="stat-label">Active Jobs</div>
              </div>
              <div className="hero-stat">
                <div className="stat-number">{stats.companies}+</div>
                <div className="stat-label">Companies</div>
              </div>
              <div className="hero-stat">
                <div className="stat-number">{stats.candidates.toLocaleString()}+</div>
                <div className="stat-label">Job Seekers</div>
              </div>
              <div className="hero-stat">
                <div className="stat-number">95%</div>
                <div className="stat-label">Success Rate</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="section" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container">
          <div className="section-header">
            <h2>Browse by Category</h2>
            <p>Explore opportunities across various industries and find your perfect match</p>
          </div>
          <div className="categories-grid">
            {categories.map((cat, i) => (
              <Link to={`/jobs?category=${cat.name}`} key={i}>
                <div className="category-card animate-fadeInUp" style={{ animationDelay: `${i * 0.05}s` }}>
                  <div className="cat-icon">{cat.icon}</div>
                  <h3>{cat.name}</h3>
                  <p>Explore positions</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Featured Opportunities</h2>
            <p>Hand-picked jobs from top companies hiring right now</p>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading featured jobs..." />
          ) : featuredJobs.length > 0 ? (
            <div className="jobs-grid stagger-children">
              {featuredJobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <h3>No jobs posted yet</h3>
              <p>Be the first to post a job! Register as an employer to get started.</p>
              <Link to="/register" className="btn btn-primary" style={{ marginTop: 16 }}>
                Post a Job
              </Link>
            </div>
          )}

          {featuredJobs.length > 0 && (
            <div style={{ textAlign: 'center', marginTop: 40 }}>
              <Link to="/jobs" className="btn btn-primary btn-lg">
                View All Jobs <ArrowRight size={18} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="section" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container">
          <div style={{
            textAlign: 'center',
            maxWidth: '600px',
            margin: '0 auto',
            padding: '40px 0'
          }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 16 }}>
              Ready to Take the Next Step?
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 32, fontSize: '1.05rem' }}>
              Join thousands of professionals who found their dream careers through JobBoard.
            </p>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary btn-lg">
                <Users size={18} /> Join as Candidate
              </Link>
              <Link to="/register" className="btn btn-secondary btn-lg">
                <Building2 size={18} /> Hire Talent
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
