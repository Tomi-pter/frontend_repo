# Exam Exercises – Solutions

---

## Exercise 1 – Private Route Guard

```jsx
// src/components/PrivateRoute.jsx
import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PrivateRoute = () => {
  const { user } = useAuth(); // truthy when authenticated

  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

export default PrivateRoute;
```

**How to wire it up in the router:**

```jsx
<Route element={<PrivateRoute />}>
  <Route path="/home" element={<HomePage />} />
</Route>
```

---

## Exercise 2 – Public Route Redirection

```jsx
// src/components/PublicRoute.jsx
import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PublicRoute = () => {
  const { user } = useAuth();

  return user ? <Navigate to="/home" replace /> : <Outlet />;
};

export default PublicRoute;
```

**Router usage:**

```jsx
<Route element={<PublicRoute />}>
  <Route path="/login" element={<LoginPage />} />
</Route>
```

---

## Exercise 3 – Dynamic Category Route

**Router setup:**

```jsx
<Route path="/category/:genre" element={<CategoryPage />} />
```

**CategoryPage component:**

```jsx
// src/pages/CategoryPage.jsx
import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchMoviesByGenre } from "../store/moviesSlice";

const CategoryPage = () => {
  const { genre } = useParams();
  const dispatch = useDispatch();
  const { list, status } = useSelector((state) => state.movies);

  useEffect(() => {
    dispatch(fetchMoviesByGenre(genre));
  }, [genre, dispatch]);

  if (status === "loading") return <p>Loading...</p>;

  return (
    <div>
      <h1>{genre} Movies</h1>
      <ul>
        {list.map((movie) => (
          <li key={movie.id}>{movie.title}</li>
        ))}
      </ul>
    </div>
  );
};

export default CategoryPage;
```

---

## Exercise 4 – Context API – Theme Provider

```jsx
// src/context/ThemeContext.js
import React, { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light"
  );

  useEffect(() => {
    localStorage.setItem("theme", theme);
    document.body.className = theme; // applies "light" or "dark" class
  }, [theme]);

  const toggleTheme = () =>
    setTheme((prev) => (prev === "light" ? "dark" : "light"));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
```

**Usage in any component:**

```jsx
const { theme, toggleTheme } = useTheme();
<button onClick={toggleTheme}>Switch to {theme === "light" ? "dark" : "light"} mode</button>
```

---

## Exercise 5 – Redux Toolkit Slice – Movies

```js
// src/store/moviesSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchMovies = createAsyncThunk("movies/fetchAll", async () => {
  const response = await axios.get("/api/movies");
  return response.data;
});

const moviesSlice = createSlice({
  name: "movies",
  initialState: { list: [], status: "idle", error: null },
  reducers: {
    setMovies(state, action) {
      state.list = action.payload;
    },
    clearMovies(state) {
      state.list = [];
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMovies.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchMovies.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchMovies.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

export const { setMovies, clearMovies } = moviesSlice.actions;
export default moviesSlice.reducer;
```

---

## Exercise 6 – Add to Favorites Reducer

Add the following inside the same `moviesSlice`:

```js
initialState: {
  list: [],
  favorites: [],   // <-- new
  status: "idle",
  error: null,
},
reducers: {
  // ... existing reducers ...
  toggleFavorite(state, action) {
    const id = action.payload;
    const index = state.favorites.indexOf(id);
    if (index === -1) {
      state.favorites.push(id);        // add
    } else {
      state.favorites.splice(index, 1); // remove
    }
  },
},
```

Export:

```js
export const { setMovies, clearMovies, toggleFavorite } = moviesSlice.actions;
```

---

## Exercise 7 – Bug: Stale State in Async Thunk

**Problem:** The token was captured at slice creation time, not at dispatch time.

**Fix – always read the latest token via `getState()`:**

```js
export const fetchMovieDetails = createAsyncThunk(
  "movies/fetchDetails",
  async (movieId, { getState }) => {
    // Read the freshest token at the moment of the request
    const token = getState().auth.token;
    const response = await axios.get(`/api/movies/${movieId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  }
);
```

---

## Exercise 8 – HTTP Request – Error Handling (401)

```js
import { logout } from "./authSlice";

export const fetchMovies = createAsyncThunk(
  "movies/fetchAll",
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const response = await axios.get("/api/movies");
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        dispatch(logout());
        // If you have access to navigate here, use a history utility:
        window.location.href = "/login";
      }
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);
```

---

## Exercise 9 – Optimistic UI Update (Comments)

```jsx
// Inside MovieDetailsPage.jsx
const [comments, setComments] = useState(initialComments);

const handleAddComment = async (newComment) => {
  const tempComment = { ...newComment, id: Date.now(), optimistic: true };

  // 1. Optimistically add to UI immediately
  setComments((prev) => [...prev, tempComment]);

  try {
    const response = await axios.post(`/api/comments/${movieId}`, newComment);
    // 2. Replace the temp entry with the real one from the server
    setComments((prev) =>
      prev.map((c) => (c.id === tempComment.id ? response.data : c))
    );
  } catch (error) {
    // 3. Rollback on failure
    setComments((prev) => prev.filter((c) => c.id !== tempComment.id));
    console.error("Failed to post comment, reverting:", error);
  }
};
```

---

## Exercise 10 – Context vs Redux – When to Use

> **When Context API is preferable over Redux Toolkit:**
>
> Context API is the better choice when state is **UI-level** or **globally ambient** but does not require complex logic, selectors, or middleware. In this Movies App, examples include:
>
> - **Theme (Dark/Light):** The theme is a simple toggle value consumed by many components. Context avoids Redux boilerplate for something that needs no async logic.
> - **Locale/Language Preferences:** Similarly ambient and infrequently changed.
> - **Authenticated User Object:** If the auth logic is simple (read token, set user), a Context + Reducer is enough and avoids introducing the full Redux dependency.
>
> Redux Toolkit is preferable when state involves **async thunks** (e.g., fetching movie lists), **complex selectors**, **cross-slice interactions**, or when you need **DevTools** for debugging. Context re-renders every consumer on update and does not memoize by default, so it scales poorly for high-frequency updates like search results or paginated lists.

---

## Exercise 11 – Protected Nested Routes (Admin)

```jsx
// src/components/PrivateRoute.jsx – extended version
import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PrivateRoute = ({ requiredRole }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (requiredRole && user.role !== requiredRole)
    return <Navigate to="/unauthorized" replace />;

  return <Outlet />;
};

export default PrivateRoute;
```

**Router usage:**

```jsx
<Route element={<PrivateRoute requiredRole="admin" />}>
  <Route path="/admin/*" element={<AdminDashboard />} />
</Route>
```

---

## Exercise 12 – Custom Hook – useFetch

```js
// src/hooks/useFetch.js
import { useState, useEffect } from "react";
import axios from "axios";

const useFetch = (url) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get(url, {
          signal: controller.signal,
        });
        setData(response.data);
      } catch (err) {
        if (!axios.isCancel(err)) {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Abort on unmount or url change
    return () => controller.abort();
  }, [url]);

  return { data, loading, error };
};

export default useFetch;
```

**Usage:**

```jsx
const { data: movies, loading, error } = useFetch("/api/movies");
```

---

## Exercise 13 – Dark Mode – CSS Variables

**CSS (`index.css` or `App.css`):**

```css
/* Default (light) */
:root {
  --bg-color: #ffffff;
  --text-color: #111111;
  --card-bg: #f4f4f4;
}

/* Dark mode override applied via body class */
body.dark {
  --bg-color: #121212;
  --text-color: #f1f1f1;
  --card-bg: #1e1e1e;
}

body {
  background-color: var(--bg-color);
  color: var(--text-color);
  transition: background-color 0.3s ease, color 0.3s ease;
}
```

**In `ThemeProvider` (from Exercise 4) apply the class to `body`:**

```js
useEffect(() => {
  document.body.classList.remove("light", "dark");
  document.body.classList.add(theme);
  localStorage.setItem("theme", theme);
}, [theme]);
```

Every page automatically inherits the CSS variable values – no page reload needed.

---

## Exercise 14 – Route Params Validation

```jsx
// src/pages/MovieDetailsPage.jsx
import React from "react";
import { useParams, Navigate } from "react-router-dom";

const MovieDetailsPage = () => {
  const { movieId } = useParams();

  // Validate: must be a non-empty string of digits
  if (!/^\d+$/.test(movieId)) {
    return <Navigate to="/not-found" replace />;
  }

  // Safe to use movieId from here
  return <div>Movie ID: {movieId}</div>;
};

export default MovieDetailsPage;
```

**Also add the NotFoundPage route:**

```jsx
<Route path="/not-found" element={<NotFoundPage />} />
<Route path="*" element={<Navigate to="/not-found" replace />} />
```

---

## Exercise 15 – Testing – Redux Slice (toggleFavorite)

```js
// src/store/moviesSlice.test.js
import moviesReducer, { toggleFavorite } from "./moviesSlice";

describe("moviesSlice – toggleFavorite", () => {
  const initialState = {
    list: [],
    favorites: [],
    status: "idle",
    error: null,
  };

  it("adds a movie ID to favorites when it is not already there", () => {
    const nextState = moviesReducer(initialState, toggleFavorite(42));
    expect(nextState.favorites).toContain(42);
    expect(nextState.favorites).toHaveLength(1);
  });

  it("removes a movie ID from favorites when it is already present", () => {
    const stateWithFavorite = { ...initialState, favorites: [42] };
    const nextState = moviesReducer(stateWithFavorite, toggleFavorite(42));
    expect(nextState.favorites).not.toContain(42);
    expect(nextState.favorites).toHaveLength(0);
  });

  it("handles multiple favorites independently", () => {
    let state = moviesReducer(initialState, toggleFavorite(1));
    state = moviesReducer(state, toggleFavorite(2));
    state = moviesReducer(state, toggleFavorite(1)); // remove 1
    expect(state.favorites).toEqual([2]);
  });
});
```

**Run with:**

```bash
npx jest moviesSlice.test.js
```
