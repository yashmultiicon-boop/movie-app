import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../App';
import HeroSlider from '../components/HeroSlider';
import MovieSection from '../components/MovieSection';
import GenreSection from '../components/GenreSection';

const HomePage = () => {
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [popularMovies, setPopularMovies] = useState([]);
  const [topRatedMovies, setTopRatedMovies] = useState([]);
  const [nowPlayingMovies, setNowPlayingMovies] = useState([]);
  const [upcomingMovies, setUpcomingMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const [trending, popular, topRated, nowPlaying, upcoming, genreList] = await Promise.all([
        axios.get(`${API}/movies/trending`),
        axios.get(`${API}/movies/popular`),
        axios.get(`${API}/movies/top-rated`),
        axios.get(`${API}/movies/now-playing`),
        axios.get(`${API}/movies/upcoming`),
        axios.get(`${API}/genres`)
      ]);

      setTrendingMovies(trending.data.results || []);
      setPopularMovies(popular.data.results || []);
      setTopRatedMovies(topRated.data.results || []);
      setNowPlayingMovies(nowPlaying.data.results || []);
      setUpcomingMovies(upcoming.data.results || []);
      setGenres(genreList.data.genres || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black pb-20 pt-16">
      {/* Hero Slider */}
      <HeroSlider movies={trendingMovies.slice(0, 5)} />

      {/* Genres Section */}
      <GenreSection genres={genres} />

      {/* Movie Sections */}
      <div className="space-y-8 mt-8">
        <MovieSection 
          title="Trending Now" 
          movies={trendingMovies} 
          loading={loading}
        />
        
        <MovieSection 
          title="Popular" 
          movies={popularMovies} 
          loading={loading}
        />
        
        <MovieSection 
          title="Top Rated" 
          movies={topRatedMovies} 
          loading={loading}
        />
        
        <MovieSection 
          title="Now Playing" 
          movies={nowPlayingMovies} 
          loading={loading}
        />
        
        <MovieSection 
          title="Coming Soon" 
          movies={upcomingMovies} 
          loading={loading}
        />
      </div>
    </div>
  );
};

export default HomePage;