import { configureStore } from "@reduxjs/toolkit";
import movieSlice from "../slices/movieSlice";
import commentSlice from "../slices/commentSlice";
import ratingSlice from "../slices/ratingSlice";
import todoSlice from "../slices/todoSlice";

export const store = configureStore({
  reducer: {
    movies: movieSlice,
    comments: commentSlice,
    ratings: ratingSlice,
    todos: todoSlice,
  },
});
