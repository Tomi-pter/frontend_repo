import React, { useEffect, useState } from "react";
import { movieApi } from "../constants/axios";
import { movieRequests } from "../constants/requests";
import movieTrailer from "movie-trailer";
import "../styles/Banner.css";
import YouTube from "react-youtube";
import useFetch from "../hooks/useFetch";

const opts = {
  height: "400",
  width: "100%",
  playerVars: {
    autoplay: 1,
  },
};

const Banner = ({ selectedMovie }) => {
  const [movie, setMovie] = useState({
    title: "",
    release_date: "",
    backdrop_poster: "",
    overview: "",
  });
  const [trailerUrl, setTrailerUrl] = useState("");
  const endpoint = movieRequests.fetchNetflixOriginals;
  const { data: fetchedData, loading, error } = useFetch(endpoint);

  useEffect(() => {
    if (
      !selectedMovie &&
      fetchedData?.movies &&
      fetchedData.movies.length > 0
    ) {
      const randomMovie =
        fetchedData.movies[
          Math.floor(Math.random() * fetchedData.movies.length)
        ];
      setMovie(randomMovie);
    }
  }, [fetchedData, selectedMovie]);

  const truncate = (str, limit) => {
    return str?.length > limit ? str.substr(0, limit - 1) + "..." : str;
  };

  const handlePlayClick = (event) => {
    event.preventDefault();

    if (trailerUrl) {
      setTrailerUrl("");
    } else {
      movieTrailer(movie.title || "")
        .then((url) => {
          console.log(url, movie.title);
          const urlParams = new URLSearchParams(new URL(url).search);
          setTrailerUrl(urlParams.get("v"));
        })
        .catch((error) => console.log(error));
    }
  };

  if (loading) {
    return <div className="banner">Loading...</div>;
  }

  if (error) {
    return <div className="banner">Error: {error}</div>;
  }

  return (
    <div>
      <header
        className="banner"
        style={{
          backgroundImage: `url("${movie.backdrop_poster}")`,
          backgroundSize: "cover",
          backgroundPosition: "center center",
        }}
      >
        <div className="banner_contents">
          <h1 className="banner_title">{movie.title}</h1>
          <div className="banner_buttons">
            <button
              className="banner_button"
              onClick={(event) => handlePlayClick(event)}
            >
              Play
            </button>
            <button className="banner_button">My List</button>
            <span className="banner_release_date">
              {movie.release_date
                ? new Date(movie?.release_date).toISOString().split("T")[0]
                : ""}
            </span>
            <p className="banner_description">
              {truncate(movie.overview, 150)}
            </p>
          </div>
        </div>
      </header>
      {trailerUrl && <YouTube videoId={trailerUrl} opts={opts} />}
    </div>
  );
};

export default Banner;
