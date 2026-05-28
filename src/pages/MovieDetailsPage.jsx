import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import movieTrailer from "movie-trailer";
import YouTube from "react-youtube";
import Navbar from "../components/Navbar";
import CommentForm from "../components/CommentForm";
import CommentList from "../components/CommentList";
import RatingForm from "../components/RatingForm";
import useFetch from "../hooks/useFetch";
import { movieRequests } from "../constants/requests";
import { selectAllMovies } from "../slices/movieSlice";
import "../styles/MovieDetailsPage.css";

const MovieDetailsPage = () => {
  const { movieId } = useParams();
  const location = useLocation();
  const moviesFromStore = useSelector(selectAllMovies);
  const categories = Object.keys(moviesFromStore || {});

  // Fetch movie data if it was not passed through navigation state
  const { data: fetchedData, loading, error } = useFetch(
    !location.state?.movie ? movieRequests.getMovieById(movieId) : null
  );

  const [movie, setMovie] = useState(location.state?.movie || null);
  const [trailerUrl, setTrailerUrl] = useState("");

  useEffect(() => {
    if (location.state?.movie) {
      setMovie(location.state.movie);
    } else if (fetchedData) {
      // Handle wrapping of movie details in case API has a "movie" property
      const resolvedMovie = fetchedData.movie || fetchedData;
      setMovie(resolvedMovie);
    }
  }, [location.state?.movie, fetchedData]);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [movieId]);

  const handlePlayClick = (event) => {
    event.preventDefault();
    if (trailerUrl) {
      setTrailerUrl("");
    } else {
      movieTrailer(movie?.title || "")
        .then((url) => {
          if (url) {
            const urlParams = new URLSearchParams(new URL(url).search);
            setTrailerUrl(urlParams.get("v"));
          } else {
            alert("Trailer not found for this movie.");
          }
        })
        .catch((error) => {
          console.error("Error loading trailer:", error);
          alert("Could not retrieve trailer.");
        });
    }
  };

  const youtubeOpts = {
    height: "500",
    width: "100%",
    playerVars: {
      autoplay: 1,
    },
  };

  if (loading && !movie) {
    return (
      <div className="movie-page" style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <h2>Loading movie details...</h2>
      </div>
    );
  }

  if (error && !movie) {
    return (
      <div className="movie-page" style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <h2>Error: {error}</h2>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="movie-page" style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <h2>Movie not found</h2>
      </div>
    );
  }

  const formattedReleaseDate = movie.release_date
    ? new Date(movie.release_date).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "N/A";

  const releaseYear = movie.release_date
    ? new Date(movie.release_date).getFullYear()
    : "N/A";

  return (
    <div className="movie-page">
      <Navbar categories={categories} />

      {/* Cinematic Hero Section */}
      <header
        className="movie-hero"
        style={{
          backgroundImage: `url("${movie.backdrop_poster || movie.poster}")`,
        }}
      >
        <div className="hero-contents">
          <h1 className="hero-title">{movie.title}</h1>
          <div className="hero-meta">
            <span className="meta-year">{releaseYear}</span>
            {movie.type && <span className="meta-genre">{movie.type}</span>}
            {movie.author && <span className="meta-director">Directed by {movie.author}</span>}
          </div>
          <p className="hero-overview">{movie.overview}</p>
          <button className="hero-btn-play" onClick={handlePlayClick}>
            {trailerUrl ? "Close Trailer" : "▶ Play Trailer"}
          </button>
        </div>
      </header>

      {/* Embedded YouTube Trailer */}
      {trailerUrl && (
        <div className="trailer-container">
          <YouTube videoId={trailerUrl} opts={youtubeOpts} />
        </div>
      )}

      {/* Detailed Page Content split layout */}
      <main className="movie-details-layout">
        
        {/* Left Side: Information Column */}
        <section className="movie-info-section">
          <h3>Movie Information</h3>
          <div className="movie-poster-card">
            <img src={movie.poster || movie.backdrop_poster} alt={movie.title} />
          </div>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Title</span>
              <span className="info-value">{movie.title}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Release Date</span>
              <span className="info-value">{formattedReleaseDate}</span>
            </div>
            {movie.type && (
              <div className="info-item">
                <span className="info-label">Genre</span>
                <span className="info-value">{movie.type}</span>
              </div>
            )}
            {movie.author && (
              <div className="info-item">
                <span className="info-label">Director</span>
                <span className="info-value">{movie.author}</span>
              </div>
            )}
          </div>
        </section>

        {/* Right Side: Interactive Column (Ratings & Comments) */}
        <section className="interactive-section">
          <RatingForm movieId={movieId} />
          <CommentForm movieId={movieId} />
          <CommentList movieId={movieId} />
        </section>

      </main>
    </div>
  );
};

export default MovieDetailsPage;
