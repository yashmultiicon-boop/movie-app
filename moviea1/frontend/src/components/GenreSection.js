import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const GenreSection = ({ genres }) => {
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

  const handleGenreClick = (genreId, genreName) => {
    navigate(`/genre/${genreId}?name=${encodeURIComponent(genreName)}`);
  };

  return (
    <div className="px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white" style={{ fontFamily: 'Space Mono, monospace' }}>
          GENRES
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => scroll('left')}
            className="p-2 rounded-full glass-effect hover:bg-white/10 transition-all duration-300"
            data-testid="genre-scroll-left"
          >
            <ChevronLeft size={20} className="text-white" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-2 rounded-full glass-effect hover:bg-white/10 transition-all duration-300"
            data-testid="genre-scroll-right"
          >
            <ChevronRight size={20} className="text-white" />
          </button>
        </div>
      </div>
      
      <div
        ref={scrollContainerRef}
        className="flex gap-3 overflow-x-auto scrollbar-hide pb-2"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {genres.map((genre) => (
          <button
            key={genre.id}
            onClick={() => handleGenreClick(genre.id, genre.name)}
            className="glass-effect px-6 py-2.5 rounded-full text-sm text-white hover:bg-white/10 transition-all duration-300 border border-white/20 whitespace-nowrap flex-shrink-0"
            data-testid={`genre-button-${genre.name.toLowerCase()}`}
          >
            {genre.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default GenreSection;