import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Banner from "../components/Banner";
import { movieApi } from "../constants/axios";
import { movieRequests } from "../constants/requests";
import Row from "../components/Row";
import { useAppStatContext } from "../hooks/useAppStateContext";

const HomePage = () => {
  const { appState } = useAppStatContext();
  const theme = appState.theme || "dark";
  const [movies, setMovies] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const request = await movieApi.get(movieRequests.fetchAllMovies);
        setTimeout(() => {
          setMovies(request.data.movies);
          setLoading(false);
        }, 1500);
      } catch (error) {
        console.log(error);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className={`page ${theme}`}>
      <Navbar />
      <Banner loading={loading} />

      {loading ? (
        <Row title="Loading" movies={[]} loading />
      ) : (
        Object.keys(movies).map((category) => (
          <Row key={category} title={category} movies={movies[category]} />
        ))
      )}
    </div>
  );
};

export default HomePage;
