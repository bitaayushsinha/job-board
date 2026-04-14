import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

const SearchBar = ({ onSearch, initialSearch = '', initialType = '', compact = false }) => {
  const [search, setSearch] = useState(initialSearch);
  const [type, setType] = useState(initialType);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({ search, type });
    } else {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (type) params.set('type', type);
      navigate(`/jobs?${params.toString()}`);
    }
  };

  return (
    <div className="search-container">
      <form className="search-bar" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Job title, company, or keyword..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          id="search-input"
        />
        <div className="search-divider" />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          id="search-type-filter"
        >
          <option value="">All Types</option>
          <option value="full-time">Full Time</option>
          <option value="part-time">Part Time</option>
          <option value="contract">Contract</option>
          <option value="remote">Remote</option>
          <option value="internship">Internship</option>
        </select>
        <button type="submit" className="search-btn" id="search-submit">
          <Search size={18} />
          {!compact && 'Search Jobs'}
        </button>
      </form>
    </div>
  );
};

export default SearchBar;
