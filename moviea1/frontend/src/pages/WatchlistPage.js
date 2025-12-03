import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, USER_ID } from '../App';
import MovieCard from '../components/MovieCard';
import { Bookmark } from 'lucide-react';
import { Skeleton } from '../components/ui/skeleton';

const WatchlistPage = () => {
  const navigate = useNavigate();
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const fetchWatchlist = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/watchlist/${USER_ID}`);
      setWatchlist(response.data);
    } catch (error) {
      console.error('Error fetching watchlist:', error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-black pb-20 px-4 pt-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2" style={{ fontFamily: 'Space Mono, monospace' }}>
            WATCHLIST
          </h1>
          <p className="text-gray-400 text-sm">
            {watchlist.length} {watchlist.length === 1 ? 'movie' : 'movies'}
          </p>
        </div>

        {/* Content */}
        {loading ? (
          <div className="movie-grid">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
                <Skeleton className="w-full aspect-[2/3] rounded-lg bg-white/5" />
                <Skeleton className="w-3/4 h-4 mt-2 bg-white/5" />
                <Skeleton className="w-1/2 h-3 mt-2 bg-white/5" />
              </div>
            ))}
          </div>
        ) : watchlist.length > 0 ? (
          <div className="movie-grid">
            {watchlist.map((item, index) => (
              <div 
                key={item.id}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <MovieCard 
                  movie={item.movie_data} 
                  onClick={() => navigate(`/movie/${item.movie_id}`)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-gray-500">
            <Bookmark size={48} className="mx-auto mb-4 opacity-30" />
            <p>Your watchlist is empty</p>
            <p className="text-sm mt-2">Add movies you want to watch later!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WatchlistPage;