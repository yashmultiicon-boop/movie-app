import React from 'react';
import { Star } from 'lucide-react';

const MovieCard = ({ movie, onClick }) => {
  const imageUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : '/placeholder-movie.png';

  return (
    <div
      onClick={onClick}
      className="movie-card cursor-pointer group"
      data-testid={`movie-card-${movie.id}`}
    >
      <div className="relative overflow-hidden rounded-lg bg-white/5 backdrop-blur-sm border border-white/10">
        <div className="aspect-[2/3] overflow-hidden">
          <img
            src={imageUrl}
            alt={movie.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/500x750/0a0a0a/ffffff?text=No+Image';
            }}
          />
        </div>
        
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Star size={14} className="text-white fill-white" />
              <span className="text-sm font-bold text-white">
                {movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}
              </span>
            </div>
            <p className="text-xs text-gray-300 line-clamp-2">
              {movie.overview || 'No description available'}
            </p>
          </div>
        </div>
      </div>
      
      <div className="mt-3 px-1">
        <h3 className="text-sm font-semibold text-white line-clamp-2 group-hover:text-gray-300 transition-colors">
          {movie.title}
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          {movie.release_date ? new Date(movie.release_date).getFullYear() : 'TBA'}
        </p>
      </div>
    </div>
  );
};

export default MovieCard;