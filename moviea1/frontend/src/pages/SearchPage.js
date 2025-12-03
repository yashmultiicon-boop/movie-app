import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { API } from '../App';
import MovieCard from '../components/MovieCard';
import { Input } from '../components/ui/input';
import { Search, X } from 'lucide-react';
import { Skeleton } from '../components/ui/skeleton';

const SearchPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const searchTimeoutRef = useRef(null);

  useEffect(() => {
    if (initialQuery) {
      searchMovies(1, initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    if (query.trim() && query !== initialQuery) {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      searchTimeoutRef.current = setTimeout(() => {
        searchMovies(1, query);
      }, 500);
    } else if (!query.trim()) {
      setMovies([]);
      setHasMore(false);
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [query]);

  const searchMovies = async (pageNum, searchQuery) => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const response = await axios.get(`${API}/movies/search`, {
        params: { query: searchQuery, page: pageNum }
      });
      
      const newMovies = response.data.results || [];
      if (pageNum === 1) {
        setMovies(newMovies);
      } else {
        setMovies(prev => [...prev, ...newMovies]);
      }
      
      setPage(pageNum);
      setHasMore(response.data.page < response.data.total_pages);
    } catch (error) {
      console.error('Error searching movies:', error);
    }
    setLoading(false);
  };

  const loadMore = () => {
    if (!loading && hasMore) {
      searchMovies(page + 1, query);
    }
  };

  return (
    <div className="min-h-screen bg-black pb-20 px-4 pt-24">
      <div className="max-w-7xl mx-auto">
        {/* Search Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Space Mono, monospace' }}>
            SEARCH
          </h1>
          
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <Input
              type="text"
              placeholder="Search for movies..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-12 pr-12 py-6 bg-white/5 border-white/10 text-white placeholder:text-gray-500 rounded-2xl focus:border-white/30 focus:ring-2 focus:ring-white/20 transition-all duration-300"
              data-testid="search-input"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                data-testid="clear-search-button"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        {loading && movies.length === 0 ? (
          <div className="movie-grid">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
                <Skeleton className="w-full aspect-[2/3] rounded-lg bg-white/5" />
                <Skeleton className="w-3/4 h-4 mt-2 bg-white/5" />
                <Skeleton className="w-1/2 h-3 mt-2 bg-white/5" />
              </div>
            ))}
          </div>
        ) : movies.length > 0 ? (
          <>
            <div className="mb-4 text-gray-400 text-sm">
              Found {movies.length} results for "{query}"
            </div>
            <div className="movie-grid">
              {movies.map((movie, index) => (
                <div 
                  key={`${movie.id}-${index}`}
                  className="animate-fade-in"
                  style={{ animationDelay: `${(index % 12) * 0.05}s` }}
                >
                  <MovieCard movie={movie} onClick={() => navigate(`/movie/${movie.id}`)} />
                </div>
              ))}
            </div>
            
            {hasMore && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={loadMore}
                  disabled={loading}
                  className="glass-effect px-8 py-3 rounded-full text-white hover:bg-white/10 transition-all duration-300 disabled:opacity-50"
                  data-testid="load-more-button"
                >
                  {loading ? 'Loading...' : 'Load More'}
                </button>
              </div>
            )}
          </>
        ) : query.trim() ? (
          <div className="text-center py-20 text-gray-500">
            <Search size={48} className="mx-auto mb-4 opacity-30" />
            <p>No movies found for "{query}"</p>
          </div>
        ) : (
          <div className="text-center py-20 text-gray-500">
            <Search size={48} className="mx-auto mb-4 opacity-30" />
            <p>Start typing to search for movies</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;