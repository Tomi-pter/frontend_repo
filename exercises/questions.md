# Advanced React & State Management Exam Exercises

This document contains **18 isolated sandbox scenarios** designed for exams, technical interviews, or hands-on practice. These exercises are directly inspired by the architecture of the Movies App, focusing on **React Router**, the **Context API**, **Redux Toolkit (RTK)**, and **Axios HTTP Requests**.

Each exercise contains a concrete scenario, a code snippet (which may be buggy, incomplete, or a placeholder), and a clear task description.

---

## Table of Contents
1. [Routing & Navigation Guards (4 Exercises)](#routing--navigation-guards)
2. [Context API & Reducer Management (4 Exercises)](#context-api--reducer-management)
3. [Redux Toolkit Slices & Thunks (5 Exercises)](#redux-toolkit-slices--thunks)
4. [Axios HTTP Integration & Authentication (4 Exercises)](#axios-http-integration--authentication)
5. [Feature Sandbox: Theme Switcher (1 Exercise)](#feature-sandbox-theme-switcher)

---

## Routing & Navigation Guards

### Exercise 1: Spot the Navigation Infinite Loop (Routing)
**Scenario:** A developer wants to restrict unauthorized users from accessing `/home`. They implement a `PrivateRoute` component that checks the auth token. However, when an unauthenticated user visits `/home`, the tab crashes due to a "Maximum call stack size exceeded" error.

**Buggy Code:**
```jsx
// PrivateRoute.jsx
import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const PrivateRoute = () => {
  const token = localStorage.getItem("token");
  
  if (!token) {
    // Attempting to redirect unauthenticated users
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
};

export default PrivateRoute;
```

**Task:** 
1. Identify why this code causes an infinite redirect loop.
2. Write the corrected `PrivateRoute` component that securely redirects unauthenticated users to `/login` instead.

---

### Exercise 2: Implementing a Role-Based Route Guard (Routing)
**Scenario:** The application needs to introduce an Admin role. Certain routes (e.g. `/admin/add-movie`) must only be accessible if the user's role is `"admin"`. Unauthenticated users should go to `/login`, and authenticated non-admin users should be redirected to `/unauthorized`.

**Target Route Structure:**
```jsx
<Route element={<AdminRoute />}>
  <Route path="/admin/add-movie" element={<AddMoviePage />} />
</Route>
```

**Task:**
Write the complete `AdminRoute.jsx` component. It must retrieve the user object from `localStorage` (stored under the key `"user"` as a JSON string containing `{ token: "...", role: "admin" }`) and implement the described guard logic.

---

### Exercise 3: Passing and Recovering Safe Transition State (Routing)
**Scenario:** When clicking a movie card, you want to redirect the user to `/movie/:movieId` and pass the `movie` object through the navigation state so it renders immediately. If the user navigates *directly* to that URL (without clicking a card), the transition state is missing, causing a crash.

**Buggy Detail Page Component:**
```jsx
import React from "react";
import { useLocation } from "react-router-dom";

const MovieDetailsPage = () => {
  const location = useLocation();
  const movie = location.state.movie; // Crashes on direct page load!

  return (
    <div>
      <h1>{movie.title}</h1>
      <p>{movie.overview}</p>
    </div>
  );
};
```

**Task:**
Refactor this code to make it crash-resilient. If the transition state `location.state` or `location.state.movie` is undefined, it should display a loading message: `"Loading from fallback database..."` instead of throwing an error.

---

### Exercise 4: Implementing Public-Only Guest Routes (Routing)
**Scenario:** An authenticated user who is already logged in should not be allowed to visit the `/login` or `/register` pages. If they try, they should be automatically redirected to `/home`.

**Task:**
Write a React component named `PublicRoute.jsx` that acts as a router outlet guard. If a user token is found in `localStorage`, redirect them immediately to `/home`. Otherwise, render the nested routes using `<Outlet />`.

---

## Context API & Reducer Management

### Exercise 5: Context State Loss on Form Interaction (Context API)
**Scenario:** A developer implements a global context to manage state. However, whenever they call the dispatch method to update a single key, all other keys in the global context state are wiped out (become undefined).

**Buggy Reducer:**
```javascript
// AppStateReducer.js
export const AppStateReducer = (state, action) => {
  switch (action.type) {
    case "SET_USER":
      return {
        user: action.payload,
        isAuthenticated: true
      };
    case "SET_LOADING":
      return {
        isLoading: action.payload
      };
    default:
      return state;
  }
};
```

**Task:**
1. Explain why calling the `SET_LOADING` action deletes the `user` and `isAuthenticated` fields.
2. Rewrite the `AppStateReducer` to correctly preserve the existing state properties when updating individual keys.

---

### Exercise 6: The "No Context Provider" Crash (Context API)
**Scenario:** A developer imports a custom hook `useAppStateContext()` inside their `Navbar` component. During testing, the entire application crashes with: `TypeError: Cannot read properties of null (reading 'appState')`.

**Buggy Hook:**
```javascript
// useAppStateContext.js
import { useContext } from "react";
import { AppStateContext } from "../context/AppStateProvider";

export const useAppStateContext = () => {
  const context = useContext(AppStateContext);
  return context;
};
```

**Task:**
1. Why is this hook returning `null` or throwing this error?
2. Refactor the hook to proactively check if `context` is undefined or null, throwing a clear, descriptive developer-facing error message (e.g. `"useAppStateContext must be used within an AppStateProvider"`).

---

### Exercise 7: Dispatching Actions from Async Events in Context (Context API)
**Scenario:** You have a login form. When the user submits their credentials, you want to dispatch a `Login` action to the Context reducer *after* an API call successfully finishes.

**Incomplete Code:**
```jsx
import React, { useState } from "react";
import { useAppStateContext } from "../hooks/useAppStateContext";
import axios from "axios";

const LoginForm = () => {
  const { dispatch } = useAppStateContext();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    // TODO: Make POST request to "/login" and dispatch to context
  };

  return <form onSubmit={handleSubmit}>...</form>;
};
```

**Task:**
Complete the `handleSubmit` function. It must:
1. Send an HTTP POST request to `http://localhost:8080/users/login` using Axios.
2. On success, dispatch a `"Login"` action to save the payload containing `{ token: response.data.token, username: response.data.username }`.
3. Save the response data to `localStorage` under the `"user"` key.

---

### Exercise 8: Reacting to Context Logouts Globally (Context API)
**Scenario:** When a user logs out, they dispatch a `"Logout"` action. However, the token remains in `localStorage`, meaning that if they refresh the page, they are automatically logged back in!

**Buggy Reducer Segment:**
```javascript
case "Logout":
  return {
    isAuthenticated: false,
    user: null
  };
```

**Task:**
Fix the reducer action so that global authentication state is cleanly reset *and* the token/user information is completely purged from the browser's `localStorage` during the logout process.

---

## Redux Toolkit Slices & Thunks

### Exercise 9: Stale Redux UI State After Action Success (RTK)
**Scenario:** A user fills out the `CommentForm` and posts a comment. The server successfully saves the comment, and the dispatch resolves. However, the `CommentList` component (which is listening to the Redux slice selector) does not render the new comment until the user manually refreshes the page.

**Original Slice:**
```javascript
// commentSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

export const addComment = createAsyncThunk(
  "comments/add",
  async ({ movieId, commentData }) => {
    const response = await axios.post(`/comments/${movieId}`, commentData);
    return response.data; // Returns { comment: { title: "...", comment: "..." } }
  }
);

const commentSlice = createSlice({
  name: "comments",
  initialState: { comments: [], status: "idle" },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(addComment.fulfilled, (state, action) => {
        state.status = "success";
        // Bug: We do not update the local state array!
      });
  }
});
```

**Task:**
Fix the `addComment.fulfilled` action in the slice reducer so that the newly returned comment (accessible via `action.payload.comment`) is automatically appended to the `state.comments` array, updating the UI immediately.

---

### Exercise 10: Race Condition in Async Thunks (RTK)
**Scenario:** A category filter page allows users to click through categories rapidly (Comedy, Horror, Action). Since each click fires a new async thunk `getMoviesByCategory(category)`, responses return out of order. The user clicks Action and then rapidly clicks Comedy, but the Action movies load *after* Comedy, overwriting the list with the wrong movies.

**Buggy Slice Reducer:**
```javascript
.addCase(getMoviesByCategory.fulfilled, (state, action) => {
  state.status = "success";
  state.moviesList = action.payload; 
})
```

**Task:**
Describe how you would solve this race condition. 
*(Hint: Think about either using the `meta.arg` argument to ensure we only update when the category matches, or storing the movies by category keys inside an object map e.g., `state.movies[category] = movies`).*
Implement the RTK builder case using the key-based object map strategy.

---

### Exercise 11: Direct State Mutation Crash in RTK Selector (RTK)
**Scenario:** A developer wants to display comments in reverse chronological order. They write a selector in the slice, but React throws a runtime error saying: `TypeError: Cannot assign to read only property '0' of object '[object Array]'`.

**Buggy Selector:**
```javascript
export const selectSortedComments = (state) => {
  const comments = state.comments.comments;
  return comments.sort((a, b) => new Date(b.date) - new Date(a.date));
};
```

**Task:**
1. Explain why this selector throws a read-only mutation error (related to Redux Toolkit's Immer freezing state).
2. Rewrite the selector using a non-mutating strategy (e.g. slicing/spreading the array) so that the comments are safely sorted without mutating the Redux state directly.

---

### Exercise 12: Proper Error Extraction in Async Thunks (RTK)
**Scenario:** When a network request fails (e.g. 404 Not Found), the async thunk gets rejected. However, the UI displays `state.error` as `"Rejected"` or `undefined` instead of the actual error message sent from the backend server (`response.data.message`).

**Incomplete Thunk:**
```javascript
export const fetchTodoById = createAsyncThunk(
  "todos/fetchById",
  async (todoId) => {
    const response = await axios.get(`/todos/${todoId}`);
    return response.data;
  }
);
```

**Task:**
Refactor `fetchTodoById` using the `thunkAPI` parameter (`rejectWithValue`) to safely extract and pass the server error message (`error.response.data.message`) to the rejected action payload on failure.

---

### Exercise 13: Implementing a Toggle Action in RTK (RTK)
**Scenario:** You need to add a simple synchronous feature inside `todoSlice.js` to toggle the completion status of a todo item locally (without a server request).

**Initial Slice:**
```javascript
const todoSlice = createSlice({
  name: "todos",
  initialState: { list: [] },
  reducers: {
    // TODO: Implement toggleTodo
  }
});
```

**Task:**
Complete the `toggleTodo` reducer function inside the `reducers` object. The action will receive `action.payload` which represents the `id` of the todo. Use RTK's mutating style (enabled by Immer) to toggle the `.completed` boolean of the item.

---

## Axios HTTP Integration & Authentication

### Exercise 14: Expired Token in Header (Axios Interceptors)
**Scenario:** The app attaches the user token from `localStorage` when creating the Axios instance. However, if a user logs in *after* the application loads, their API requests still fail with a `401 Unauthorized` error because the dynamic token was not refreshed.

**Buggy Axios Config:**
```javascript
import axios from "axios";

export const movieApi = axios.create({
  baseURL: "http://localhost:8080",
  headers: {
    Authorization: `Bearer ${JSON.parse(localStorage.getItem('user'))?.token}`
  }
});
```

**Task:**
1. Explain why the token is stale for users logging in after initial loading.
2. Refactor the config using an **Axios Request Interceptor** (`movieApi.interceptors.request.use`) to dynamically fetch the newest token from `localStorage` right before every request is dispatched.

---

### Exercise 15: Silent Refresh on 401 Unauthorized (Axios Interceptors)
**Scenario:** When the backend returns a `401 Unauthorized` status code, it indicates the token has expired. You want to automatically redirect the user to `/login` and clear the invalid session.

**Task:**
Write an **Axios Response Interceptor** that catches response errors. If the error status code is `401`, it must clear the `"user"` key from `localStorage`, dispatch a `"Logout"` event (or force navigate to `/login`), and reject the promise.

---

### Exercise 16: Handling Double Submit Race Conditions (HTTP Requests)
**Scenario:** A user is submitting a comment but double-clicks the "Submit" button rapidly. This triggers two identical HTTP POST requests, creating duplicated comments on the backend database.

**Incomplete Form Component:**
```jsx
const CommentForm = ({ movieId }) => {
  const [comment, setComment] = useState("");
  
  const onSubmit = async (e) => {
    e.preventDefault();
    await axios.post(`/comments/${movieId}`, { comment });
    setComment("");
  };
  
  return (
    <form onSubmit={onSubmit}>
      <textarea value={comment} onChange={(e) => setComment(e.target.value)} />
      <button type="submit">Post</button>
    </form>
  );
};
```

**Task:**
Modify the form component to introduce a `loading` local state. Disable the submit button while the request is in progress to prevent duplicate clicks.

---

### Exercise 17: Global Request Rate Limiting / Debounce (HTTP Requests)
**Scenario:** A search input fetches movie search results from `/movies/search?query=val` on every keystroke. Typing `"Inception"` triggers 9 requests in 1 second, overloading the server.

**Buggy Search Input:**
```jsx
const MovieSearch = () => {
  const [results, setResults] = useState([]);

  const handleInputChange = async (e) => {
    const value = e.target.value;
    const res = await axios.get(`/movies/search?query=${value}`);
    setResults(res.data);
  };

  return <input type="text" onChange={handleInputChange} />;
};
```

**Task:**
Implement a custom debounce function or utilize `useEffect` cleanup timers to fetch results *only* after the user has stopped typing for `500ms`.

---

## Feature Sandbox: Theme Switcher

### Exercise 18: Theme Context Switcher (Dark/Light Mode)
**Scenario:** You want to implement a toggleable Light/Dark mode switcher context. The selected theme (`"light"` or `"dark"`) should be applied as a class to the root `document.body` and persisted in `localStorage` so it remains active on page reload.

**Incomplete Setup:**
```javascript
// ThemeContext.js
import React, { createContext, useState, useEffect } from "react";

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  // TODO: Implement state initialization, storage persistence, and body class application
  
  return (
    <ThemeContext.Provider value={{}}>
      {children}
    </ThemeContext.Provider>
  );
};
```

**Task:**
Complete the `ThemeProvider` component:
1. Initialize the state by checking if a `"theme"` key exists in `localStorage`. If not, default to `"dark"`.
2. Apply the active theme class (`"light"` or `"dark"`) to `document.body` inside a `useEffect` whenever the theme changes.
3. Implement a `toggleTheme` function that toggles between `"light"` and `"dark"`, saving the new value to `localStorage`.
4. Expose the `theme` value and `toggleTheme` function to the Provider's children.
