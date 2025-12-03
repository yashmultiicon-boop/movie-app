import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { Input } from './ui/input';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowSearch(false);
      setSearchQuery('');
    }
  };

  const toggleSearch = () => {
    setShowSearch(!showSearch);
    if (showSearch) {
      setSearchQuery('');
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-effect border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => navigate('/')}
          className="text-2xl font-bold tracking-tight hover:text-gray-300 transition-colors"
          style={{ fontFamily: 'Space Mono, monospace' }}
          data-testid="header-logo"
        >
          CINEVIBE
        </button>

        {/* Desktop Search Bar */}
        <div className="hidden md:block flex-1 max-w-md mx-8">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <Input
              type="text"
              placeholder="Search movies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-2 bg-white/5 border-white/10 text-white placeholder:text-gray-500 rounded-full focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all duration-300"
              data-testid="header-search-input"
            />
          </form>
        </div>

        {/* Mobile Search Button */}
        <button
          onClick={toggleSearch}
          className="md:hidden glass-effect p-2.5 rounded-full hover:bg-white/10 transition-all duration-300"
          data-testid="mobile-search-toggle"
        >
          {showSearch ? <X size={20} /> : <Search size={20} />}
        </button>
      </div>

      {/* Mobile Search Dropdown */}
      {showSearch && (
        <div className="md:hidden px-4 pb-4 animate-fade-in">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <Input
              type="text"
              placeholder="Search movies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              className="w-full pl-12 pr-4 py-3 bg-white/5 border-white/10 text-white placeholder:text-gray-500 rounded-full focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all duration-300"
              data-testid="mobile-search-input"
            />
          </form>
        </div>
      )}
    </header>
  );
};

export default Header;