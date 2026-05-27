import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import Row from "../components/Row";
import { useDispatch, useSelector } from "react-redux";
import {
  getMoviesByCategory,
  getMoviesStatus,
  selectMoviesByCategory,
} from "../slices/movieSlice";

const CategoryPage = () => {
  const { category } = useParams();
  const movies = useSelector(selectMoviesByCategory(category));
  const status = useSelector(getMoviesStatus);
  const dispatch = useDispatch();
  console.log(category, status);
  console.log(movies);

  useEffect(() => {
    if (status === "idle") {
      dispatch(getMoviesByCategory(category));
    }
  }, [dispatch, category, status]);

  return (
    <div>
      <h1>{category}</h1>
      {movies && <Row title={category} movies={movies} />}
    </div>
  );
};

export default CategoryPage;
