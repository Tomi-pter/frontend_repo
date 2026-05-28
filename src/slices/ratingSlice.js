import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { movieApi } from "../constants/axios";
import { ratingRequests } from "../constants/requests";

const initialState = {
  status: "idle",
  error: null,
};

export const addRating = createAsyncThunk(
  "ratings/add",
  async ({ movieId, rating }) => {
    try {
      const response = await movieApi.post(ratingRequests.addRating(movieId), {
        rating,
      });
      return response.data;
    } catch (error) {
      return error.response?.data || { error: error.message };
    }
  },
);

const ratingSlice = createSlice({
  name: "ratings",
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(addRating.pending, (state) => {
        state.status = "loading";
      })
      .addCase(addRating.rejected, (state, action) => {
        state.error = action.error.message;
        state.status = "failed";
      })
      .addCase(addRating.fulfilled, (state, action) => {
        state.status = "success";
      });
  },
});

export default ratingSlice.reducer;

export const getRatingsStatus = (state) => state.ratings.status;
export const getRatingsError = (state) => state.ratings.error;
