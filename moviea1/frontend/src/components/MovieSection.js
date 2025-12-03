import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import MovieCard from './MovieCard';
import { Skeleton } from './ui/skeleton';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const MovieSection = ({ title, movies, loading }) => {
  const scrollContainerRef = useRef(null);
  const navigate = useNavigate();

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300;
      const newScrollLeft = scrollContainerRef.current.scrollLeft + (direction === 'left' ? -scrollAmount : scrollAmount);
      scrollContainerRef.current.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="px-4 py-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white" style={{ fontFamily: 'Space Mono, monospace' }}>
          {title}
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => scroll('left')}
            className="p-2 rounded-full glass-effect hover:bg-white/10 transition-all duration-300"
            data-testid={`scroll-left-${title.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <ChevronLeft size={20} className="text-white" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-2 rounded-full glass-effect hover:bg-white/10 transition-all duration-300"
            data-testid={`scroll-right-${title.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <ChevronRight size={20} className="text-white" />
          </button>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide pb-4"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {loading ? (
          [...Array(10)].map((_, i) => (
            <div key={i} className="flex-shrink-0 w-[160px] sm:w-[180px]">
              <Skeleton className="w-full aspect-[2/3] rounded-lg bg-white/5" />
              <Skeleton className="w-3/4 h-4 mt-2 bg-white/5" />
              <Skeleton className="w-1/2 h-3 mt-2 bg-white/5" />
            </div>
          ))
        ) : (
          movies.map((movie) => (
            <div key={movie.id} className="flex-shrink-0 w-[160px] sm:w-[180px]">
              <MovieCard movie={movie} onClick={() => navigate(`/movie/${movie.id}`)} />
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MovieSection;