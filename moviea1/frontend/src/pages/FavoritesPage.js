import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, USER_ID } from '../App';
import MovieCard from '../components/MovieCard';
import { Heart } from 'lucide-react';
import { Skeleton } from '../components/ui/skeleton';

const FavoritesPage = () => {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/favorites/${USER_ID}`);
      setFavorites(response.data);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-black pb-20 px-4 pt-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2" style={{ fontFamily: 'Space Mono, monospace' }}>
            FAVORITES
          </h1>
          <p className="text-gray-400 text-sm">
            {favorites.length} {favorites.length === 1 ? 'movie' : 'movies'}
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
        ) : favorites.length > 0 ? (
          <div className="movie-grid">
            {favorites.map((fav, index) => (
              <div 
                key={fav.id}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <MovieCard 
                  movie={fav.movie_data} 
                  onClick={() => navigate(`/movie/${fav.movie_id}`)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-gray-500">
            <Heart size={48} className="mx-auto mb-4 opacity-30" />
            <p>No favorite movies yet</p>
            <p className="text-sm mt-2">Start adding movies to your favorites!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FavoritesPage;