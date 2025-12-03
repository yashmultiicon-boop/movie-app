import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API } from '../App';
import MovieCard from '../components/MovieCard';
import { Skeleton } from '../components/ui/skeleton';
import { ArrowLeft } from 'lucide-react';

const GenrePage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const genreName = searchParams.get('name');
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    if (id) {
      fetchGenreMovies(1);
    }
  }, [id]);

  const fetchGenreMovies = async (pageNum) => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/movies/genre/${id}`, {
        params: { page: pageNum }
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
      console.error('Error fetching genre movies:', error);
    }
    setLoading(false);
  };

  const loadMore = () => {
    if (!loading && hasMore) {
      fetchGenreMovies(page + 1);
    }
  };

  return (
    <div className="min-h-screen bg-black pb-20 px-4 pt-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <button
            onClick={() => navigate(-1)}
            className="mb-4 flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            data-testid="back-button"
          >
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
          
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2" style={{ fontFamily: 'Space Mono, monospace' }}>
            {genreName || 'GENRE'}
          </h1>
          <p className="text-gray-400 text-sm">
            {movies.length} movies
          </p>
        </div>

        {/* Movies Grid */}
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
        ) : (
          <>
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
        )}
      </div>
    </div>
  );
};

export default GenrePage;