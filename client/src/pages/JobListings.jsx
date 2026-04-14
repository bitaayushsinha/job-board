import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import JobCard from '../components/JobCard';
import LoadingSpinner from '../components/LoadingSpinner';
import api from '../services/api';

const categories = [
  'All', 'Technology', 'Marketing', 'Design', 'Sales',
  'Finance', 'Healthcare', 'Education', 'Engineering',
  'Human Resources', 'Customer Service', 'Other'
];

const JobListings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const currentPage = parseInt(searchParams.get('page') || '1');
  const searchQuery = searchParams.get('search') || '';
  const typeFilter = searchParams.get('type') || '';
  const categoryFilter = searchParams.get('category') || '';

  useEffect(() => {
    fetchJobs();
  }, [searchParams]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        limit: 12,
        ...(searchQuery && { search: searchQuery }),
        ...(typeFilter && { type: typeFilter }),
        ...(categoryFilter && categoryFilter !== 'All' && { category: categoryFilter }),
      };

      const res = await api.get('/jobs', { params });
      setJobs(res.data.jobs);
      setTotalPages(res.data.totalPages);
      setTotal(res.data.total);
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = ({ search, type }) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (type) params.set('type', type);
    if (categoryFilter) params.set('category', categoryFilter);
    params.set('page', '1');
    setSearchParams(params);
  };

  const handleCategoryClick = (cat) => {
    const params = new URLSearchParams(searchParams);
    if (cat === 'All') {
      params.delete('category');
    } else {
      params.set('category', cat);
    }
    params.set('page', '1');
    setSearchParams(params);
  };

  const handlePageChange = (page) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', page.toString());
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      {/* Search Section */}
      <section className="search-section">
        <div className="container">
          <SearchBar
            onSearch={handleSearch}
            initialSearch={searchQuery}
            initialType={typeFilter}
          />
          <div className="search-filters">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`filter-chip ${(categoryFilter === cat || (!categoryFilter && cat === 'All')) ? 'active' : ''}`}
                onClick={() => handleCategoryClick(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Job Listings */}
      <section className="listings-page">
        <div className="container">
          <div className="listings-header">
            <div>
              <h1>
                {searchQuery ? `Results for "${searchQuery}"` : 'All Job Listings'}
              </h1>
              <span className="listings-count">{total} jobs found</span>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner text="Searching jobs..." />
          ) : jobs.length > 0 ? (
            <>
              <div className="jobs-grid stagger-children">
                {jobs.map((job) => (
                  <JobCard key={job._id} job={job} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(p => Math.abs(p - currentPage) <= 2 || p === 1 || p === totalPages)
                    .map((page, i, arr) => (
                      <span key={page}>
                        {i > 0 && arr[i - 1] !== page - 1 && <span style={{ padding: '10px 4px', color: 'var(--text-muted)' }}>...</span>}
                        <button
                          className={page === currentPage ? 'active' : ''}
                          onClick={() => handlePageChange(page)}
                        >
                          {page}
                        </button>
                      </span>
                    ))
                  }
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <h3>No jobs found</h3>
              <p>Try adjusting your search or filters to find what you're looking for.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default JobListings;
