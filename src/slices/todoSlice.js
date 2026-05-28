import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { movieApi } from "../constants/axios";
import { todoRequests } from "../constants/requests";

const initialState = {
  todos: [],
  status: "idle",
  error: null,
};

export const getTodos = createAsyncThunk("todos/fetchAll", async () => {
  try {
    const response = await movieApi.get(todoRequests.getTodos);
    return response.data;
  } catch (error) {
    return error.response?.data || { error: error.message };
  }
});

export const addTodo = createAsyncThunk("todos/add", async (todoText) => {
  try {
    const response = await movieApi.post(todoRequests.addTodo, {
      todo: todoText,
    });
    return response.data;
  } catch (error) {
    return error.response?.data || { error: error.message };
  }
});

export const getTodoByIndex = createAsyncThunk(
  "todos/fetchByIndex",
  async (index) => {
    try {
      const response = await movieApi.get(todoRequests.getTodoByIndex(index));
      return response.data;
    } catch (error) {
      return error.response?.data || { error: error.message };
    }
  },
);

export const updateTodo = createAsyncThunk(
  "todos/update",
  async ({ index, todoText }) => {
    try {
      const response = await movieApi.put(todoRequests.updateTodo(index), {
        todo: todoText,
      });
      return response.data;
    } catch (error) {
      return error.response?.data || { error: error.message };
    }
  },
);

export const deleteTodo = createAsyncThunk("todos/delete", async (index) => {
  try {
    const response = await movieApi.delete(todoRequests.deleteTodo(index));
    return response.data;
  } catch (error) {
    return error.response?.data || { error: error.message };
  }
});

const todoSlice = createSlice({
  name: "todos",
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(getTodos.pending, (state) => {
        state.status = "loading";
      })
      .addCase(getTodos.rejected, (state, action) => {
        state.error = action.error.message;
        state.status = "failed";
      })
      .addCase(getTodos.fulfilled, (state, action) => {
        state.todos = Array.isArray(action.payload) ? action.payload : [];
        state.status = "success";
      })
      .addCase(addTodo.pending, (state) => {
        state.status = "loading";
      })
      .addCase(addTodo.rejected, (state, action) => {
        state.error = action.error.message;
        state.status = "failed";
      })
      .addCase(addTodo.fulfilled, (state, action) => {
        state.todos = Array.isArray(action.payload) ? action.payload : [];
        state.status = "success";
      })
      .addCase(getTodoByIndex.pending, (state) => {
        state.status = "loading";
      })
      .addCase(getTodoByIndex.rejected, (state, action) => {
        state.error = action.error.message;
        state.status = "failed";
      })
      .addCase(getTodoByIndex.fulfilled, (state, action) => {
        state.status = "success";
      })
      .addCase(updateTodo.pending, (state) => {
        state.status = "loading";
      })
      .addCase(updateTodo.rejected, (state, action) => {
        state.error = action.error.message;
        state.status = "failed";
      })
      .addCase(updateTodo.fulfilled, (state, action) => {
        state.todos = Array.isArray(action.payload) ? action.payload : [];
        state.status = "success";
      })
      .addCase(deleteTodo.pending, (state) => {
        state.status = "loading";
      })
      .addCase(deleteTodo.rejected, (state, action) => {
        state.error = action.error.message;
        state.status = "failed";
      })
      .addCase(deleteTodo.fulfilled, (state, action) => {
        state.todos = Array.isArray(action.payload) ? action.payload : [];
        state.status = "success";
      });
  },
});

export default todoSlice.reducer;

export const selectAllTodos = (state) => state.todos.todos;
export const getTodosStatus = (state) => state.todos.status;
export const getTodosError = (state) => state.todos.error;
