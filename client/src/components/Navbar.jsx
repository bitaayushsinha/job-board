import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, Menu, X, LogOut, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    return user.role === 'employer' ? '/employer/dashboard' : '/candidate/dashboard';
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">
            <Briefcase size={20} />
          </span>
          <span className="logo-text">JobBoard</span>
        </Link>

        <div className="navbar-links">
          <Link to="/">Home</Link>
          <Link to="/jobs">Browse Jobs</Link>

          {user ? (
            <>
              <Link to={getDashboardLink()}>
                <LayoutDashboard size={16} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                Dashboard
              </Link>
              {user.role === 'employer' && (
                <Link to="/employer/post-job" className="nav-btn-primary">Post a Job</Link>
              )}
              <button onClick={handleLogout} className="nav-btn-outline">
                <LogOut size={16} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-btn-outline">Sign In</Link>
              <Link to="/register" className="nav-btn-primary">Get Started</Link>
            </>
          )}
        </div>

        <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="mobile-menu">
          <Link to="/" onClick={() => setMobileOpen(false)}>Home</Link>
          <Link to="/jobs" onClick={() => setMobileOpen(false)}>Browse Jobs</Link>
          {user ? (
            <>
              <Link to={getDashboardLink()} onClick={() => setMobileOpen(false)}>Dashboard</Link>
              {user.role === 'employer' && (
                <Link to="/employer/post-job" onClick={() => setMobileOpen(false)}>Post a Job</Link>
              )}
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMobileOpen(false)}>Sign In</Link>
              <Link to="/register" onClick={() => setMobileOpen(false)}>Get Started</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
