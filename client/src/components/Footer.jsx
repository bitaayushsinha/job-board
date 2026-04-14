import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <Link to="/" className="navbar-logo" style={{ marginBottom: 8 }}>
            <span className="logo-icon">
              <Briefcase size={18} />
            </span>
            <span className="logo-text">JobBoard</span>
          </Link>
          <p>
            Your gateway to amazing career opportunities. Connect with top employers
            and find the perfect job that matches your skills and aspirations.
          </p>
        </div>

        <div className="footer-col">
          <h4>For Job Seekers</h4>
          <Link to="/jobs">Browse Jobs</Link>
          <Link to="/register">Create Account</Link>
          <Link to="/candidate/dashboard">My Applications</Link>
        </div>

        <div className="footer-col">
          <h4>For Employers</h4>
          <Link to="/employer/post-job">Post a Job</Link>
          <Link to="/employer/dashboard">Dashboard</Link>
          <Link to="/register">Sign Up</Link>
        </div>

        <div className="footer-col">
          <h4>Company</h4>
          <Link to="/">About Us</Link>
          <Link to="/">Contact</Link>
          <Link to="/">Privacy Policy</Link>
          <Link to="/">Terms of Service</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} JobBoard. All rights reserved. Built with ❤️</p>
      </div>
    </footer>
  );
};

export default Footer;
