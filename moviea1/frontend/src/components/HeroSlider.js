import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Star, Play } from 'lucide-react';

const HeroSlider = ({ movies }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (movies.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % movies.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [movies.length]);

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + movies.length) % movies.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % movies.length);
  };

  if (!movies || movies.length === 0) {
    return (
      <div className="relative h-[70vh] bg-gradient-to-b from-black via-gray-900 to-black">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-4" style={{ fontFamily: 'Space Mono, monospace' }}>
              CINEVIBE
            </h1>
            <p className="text-gray-400">Loading amazing movies...</p>
          </div>
        </div>
      </div>
    );
  }

  const currentMovie = movies[currentIndex];

  return (
    <div className="relative h-[70vh] overflow-hidden group">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={`https://image.tmdb.org/t/p/original${currentMovie.backdrop_path}`}
          alt={currentMovie.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/1920x1080/0a0a0a/ffffff?text=CINEVIBE';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/30" />
      </div>

      {/* Content */}
      <div className="relative h-full flex items-end pb-20 px-4 sm:px-8 lg:px-16">
        <div className="max-w-3xl animate-fade-in">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4 line-clamp-2">
            {currentMovie.title}
          </h1>
          
          <div className="flex items-center gap-4 mb-4 text-sm text-gray-300">
            <div className="flex items-center gap-2">
              <Star size={18} className="text-white fill-white" />
              <span className="font-bold text-white">{currentMovie.vote_average?.toFixed(1)}</span>
            </div>
            {currentMovie.release_date && (
              <span>{new Date(currentMovie.release_date).getFullYear()}</span>
            )}
          </div>

          <p className="text-gray-300 text-sm sm:text-base mb-6 line-clamp-3">
            {currentMovie.overview}
          </p>

          <button
            onClick={() => navigate(`/movie/${currentMovie.id}`)}
            className="glass-effect px-8 py-3 rounded-full flex items-center gap-2 hover:bg-white/20 transition-all duration-300"
            data-testid="hero-view-details-button"
          >
            <Play size={20} />
            <span>View Details</span>
          </button>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={goToPrevious}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 glass-effect p-3 rounded-full opacity-0 group-hover:opacity-100 hover:bg-white/20 transition-all duration-300"
        data-testid="hero-prev-button"
      >
        <ChevronLeft size={24} />
      </button>
      
      <button
        onClick={goToNext}
        className="absolute right-4 top-1/2 transform -translate-y-1/2 glass-effect p-3 rounded-full opacity-0 group-hover:opacity-100 hover:bg-white/20 transition-all duration-300"
        data-testid="hero-next-button"
      >
        <ChevronRight size={24} />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2">
        {movies.slice(0, 5).map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              index === currentIndex ? 'bg-white w-8' : 'bg-white/40 hover:bg-white/60'
            }`}
            data-testid={`hero-dot-${index}`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroSlider;