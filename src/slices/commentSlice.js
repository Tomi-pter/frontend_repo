import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { movieApi } from "../constants/axios";
import { commentRequests } from "../constants/requests";

const initialState = {
  comments: [],
  status: "idle",
  error: null,
};

export const getCommentsByMovieId = createAsyncThunk(
  "comments/fetchByMovieId",
  async (movieId) => {
    try {
      const response = await movieApi.get(
        commentRequests.getCommentsByMovieId(movieId),
      );
      return response.data;
    } catch (error) {
      return error.response?.data || { error: error.message };
    }
  },
);

export const addComment = createAsyncThunk(
  "comments/add",
  async ({ movieId, commentData }) => {
    try {
      const response = await movieApi.post(
        commentRequests.addComment(movieId),
        commentData,
      );
      return response.data;
    } catch (error) {
      return error.response?.data || { error: error.message };
    }
  },
);

const commentSlice = createSlice({
  name: "comments",
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(getCommentsByMovieId.pending, (state) => {
        state.status = "loading";
      })
      .addCase(getCommentsByMovieId.rejected, (state, action) => {
        state.error = action.error.message;
        state.status = "failed";
      })
      .addCase(getCommentsByMovieId.fulfilled, (state, action) => {
        state.comments = action.payload.comments || [];
        state.status = "success";
      })
      .addCase(addComment.pending, (state) => {
        state.status = "loading";
      })
      .addCase(addComment.rejected, (state, action) => {
        state.error = action.error.message;
        state.status = "failed";
      })
      .addCase(addComment.fulfilled, (state, action) => {
        state.status = "success";
      });
  },
});

export default commentSlice.reducer;

export const selectAllComments = (state) => state.comments.comments;
export const getCommentsStatus = (state) => state.comments.status;
export const getCommentsError = (state) => state.comments.error;
