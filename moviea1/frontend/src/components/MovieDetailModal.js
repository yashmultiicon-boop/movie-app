import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API, USER_ID } from '../App';
import { Dialog, DialogContent, DialogTitle } from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { Skeleton } from './ui/skeleton';
import { Heart, Bookmark, Star, Calendar, Clock, PlayCircle, X } from 'lucide-react';
import { toast } from 'sonner';

const MovieDetailModal = ({ movieId, onClose }) => {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [selectedTrailer, setSelectedTrailer] = useState(null);

  useEffect(() => {
    if (movieId) {
      fetchMovieDetails();
      checkFavorite();
      checkWatchlist();
    }
  }, [movieId]);

  const fetchMovieDetails = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/movies/${movieId}`);
      setMovie(response.data);
      
      // Find the official trailer
      const videos = response.data.videos?.results || [];
      const trailer = videos.find(v => v.type === 'Trailer' && v.site === 'YouTube') || videos[0];
      setSelectedTrailer(trailer);
    } catch (error) {
      console.error('Error fetching movie details:', error);
      toast.error('Failed to load movie details');
    }
    setLoading(false);
  };

  const checkFavorite = async () => {
    try {
      const response = await axios.get(`${API}/favorites/${USER_ID}/check/${movieId}`);
      setIsFavorite(response.data.is_favorite);
    } catch (error) {
      console.error('Error checking favorite:', error);
    }
  };

  const checkWatchlist = async () => {
    try {
      const response = await axios.get(`${API}/watchlist/${USER_ID}/check/${movieId}`);
      setInWatchlist(response.data.in_watchlist);
    } catch (error) {
      console.error('Error checking watchlist:', error);
    }
  };

  const toggleFavorite = async () => {
    try {
      if (isFavorite) {
        await axios.delete(`${API}/favorites/${USER_ID}/${movieId}`);
        setIsFavorite(false);
        toast.success('Removed from favorites');
      } else {
        await axios.post(`${API}/favorites`, {
          user_id: USER_ID,
          movie_id: movieId,
          movie_data: {
            id: movie.id,
            title: movie.title,
            poster_path: movie.poster_path,
            vote_average: movie.vote_average,
            release_date: movie.release_date,
            overview: movie.overview
          }
        });
        setIsFavorite(true);
        toast.success('Added to favorites');
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      toast.error('Failed to update favorites');
    }
  };

  const toggleWatchlist = async () => {
    try {
      if (inWatchlist) {
        await axios.delete(`${API}/watchlist/${USER_ID}/${movieId}`);
        setInWatchlist(false);
        toast.success('Removed from watchlist');
      } else {
        await axios.post(`${API}/watchlist`, {
          user_id: USER_ID,
          movie_id: movieId,
          movie_data: {
            id: movie.id,
            title: movie.title,
            poster_path: movie.poster_path,
            vote_average: movie.vote_average,
            release_date: movie.release_date,
            overview: movie.overview
          }
        });
        setInWatchlist(true);
        toast.success('Added to watchlist');
      }
    } catch (error) {
      console.error('Error toggling watchlist:', error);
      toast.error('Failed to update watchlist');
    }
  };

  return (
    <Dialog open={!!movieId} onOpenChange={onClose}>
      <DialogContent className="bg-black border-white/20 text-white max-w-6xl max-h-[95vh] p-0 overflow-hidden">
        <DialogTitle className="sr-only">{movie?.title || 'Movie Details'}</DialogTitle>
        {loading ? (
          <div className="p-6">
            <Skeleton className="w-full h-[400px] bg-white/5 mb-4" />
            <Skeleton className="w-3/4 h-8 bg-white/5 mb-2" />
            <Skeleton className="w-full h-4 bg-white/5 mb-2" />
            <Skeleton className="w-full h-4 bg-white/5" />
          </div>
        ) : movie ? (
          <ScrollArea className="h-[95vh]">
            {/* Backdrop */}
            <div className="relative h-[50vh] overflow-hidden">
              {movie.backdrop_path ? (
                <img
                  src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
                  alt={movie.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-gray-900 to-black" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />
              
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-full glass-effect hover:bg-white/20 transition-all duration-300 z-10"
                data-testid="close-modal-button"
              >
                <X size={24} />
              </button>

              {/* Movie Info Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                <h1 className="text-3xl sm:text-5xl font-bold mb-4" style={{ fontFamily: 'Space Mono, monospace' }}>
                  {movie.title}
                </h1>
                
                <div className="flex flex-wrap items-center gap-4 mb-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Star size={18} className="text-white fill-white" />
                    <span className="font-bold">{movie.vote_average?.toFixed(1)}</span>
                    <span className="text-gray-400">({movie.vote_count} votes)</span>
                  </div>
                  
                  {movie.release_date && (
                    <div className="flex items-center gap-2">
                      <Calendar size={18} />
                      <span>{new Date(movie.release_date).getFullYear()}</span>
                    </div>
                  )}
                  
                  {movie.runtime && (
                    <div className="flex items-center gap-2">
                      <Clock size={18} />
                      <span>{Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3">
                  {selectedTrailer && (
                    <button
                      onClick={() => setShowTrailer(!showTrailer)}
                      className="glass-effect px-6 py-3 rounded-full flex items-center gap-2 hover:bg-white/20 transition-all duration-300"
                      data-testid="play-trailer-button"
                    >
                      <PlayCircle size={20} />
                      <span>{showTrailer ? 'Hide Trailer' : 'Play Trailer'}</span>
                    </button>
                  )}
                  
                  <button
                    onClick={toggleFavorite}
                    className={`glass-effect px-6 py-3 rounded-full flex items-center gap-2 transition-all duration-300 ${
                      isFavorite ? 'bg-white/20' : 'hover:bg-white/10'
                    }`}
                    data-testid="toggle-favorite-button"
                  >
                    <Heart size={20} className={isFavorite ? 'fill-white' : ''} />
                    <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>
                  </button>
                  
                  <button
                    onClick={toggleWatchlist}
                    className={`glass-effect px-6 py-3 rounded-full flex items-center gap-2 transition-all duration-300 ${
                      inWatchlist ? 'bg-white/20' : 'hover:bg-white/10'
                    }`}
                    data-testid="toggle-watchlist-button"
                  >
                    <Bookmark size={20} className={inWatchlist ? 'fill-white' : ''} />
                    <span>{inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Trailer */}
            {showTrailer && selectedTrailer && (
              <div className="px-6 sm:px-8 py-6 border-b border-white/10">
                <div className="aspect-video w-full rounded-lg overflow-hidden">
                  <iframe
                    width="100%"
                    height="100%"
                    src={`https://www.youtube.com/embed/${selectedTrailer.key}`}
                    title="Movie Trailer"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    data-testid="trailer-iframe"
                  />
                </div>
              </div>
            )}

            {/* Details */}
            <div className="p-6 sm:p-8 space-y-8">
              {/* Overview */}
              <div>
                <h2 className="text-xl font-bold mb-3" style={{ fontFamily: 'Space Mono, monospace' }}>OVERVIEW</h2>
                <p className="text-gray-300 leading-relaxed">{movie.overview}</p>
              </div>

              {/* Genres */}
              {movie.genres && movie.genres.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold mb-3" style={{ fontFamily: 'Space Mono, monospace' }}>GENRES</h2>
                  <div className="flex flex-wrap gap-2">
                    {movie.genres.map((genre) => (
                      <span
                        key={genre.id}
                        className="glass-effect px-4 py-2 rounded-full text-sm border border-white/20"
                      >
                        {genre.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Cast */}
              {movie.credits?.cast && movie.credits.cast.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold mb-3" style={{ fontFamily: 'Space Mono, monospace' }}>CAST</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {movie.credits.cast.slice(0, 10).map((person) => (
                      <div key={person.id} className="text-center">
                        <div className="aspect-square rounded-lg overflow-hidden mb-2 bg-white/5">
                          {person.profile_path ? (
                            <img
                              src={`https://image.tmdb.org/t/p/w200${person.profile_path}`}
                              alt={person.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-600">
                              No Image
                            </div>
                          )}
                        </div>
                        <p className="text-sm font-semibold">{person.name}</p>
                        <p className="text-xs text-gray-500">{person.character}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Similar Movies */}
              {movie.similar?.results && movie.similar.results.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold mb-3" style={{ fontFamily: 'Space Mono, monospace' }}>SIMILAR MOVIES</h2>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
                    {movie.similar.results.slice(0, 12).map((similar) => (
                      <div
                        key={similar.id}
                        className="cursor-pointer group"
                        onClick={() => {
                          onClose();
                          setTimeout(() => {
                            // This would trigger opening a new modal with the similar movie
                            window.location.hash = `movie-${similar.id}`;
                          }, 300);
                        }}
                      >
                        <div className="aspect-[2/3] rounded-lg overflow-hidden bg-white/5">
                          {similar.poster_path ? (
                            <img
                              src={`https://image.tmdb.org/t/p/w300${similar.poster_path}`}
                              alt={similar.title}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-600 text-xs">
                              No Image
                            </div>
                          )}
                        </div>
                        <p className="text-xs mt-2 line-clamp-2">{similar.title}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        ) : (
          <div className="p-6 text-center text-gray-500">
            Failed to load movie details
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default MovieDetailModal;