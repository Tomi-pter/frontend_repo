# Questions – Solutions

---

## Exercise 1 – Spot the Navigation Infinite Loop (Routing)

### 1. Why the infinite loop occurs

The `PrivateRoute` checks whether a token exists. If there is **no token**, it redirects to `/home` instead of `/login`. But `/home` is itself protected by `PrivateRoute`, so the component is rendered again immediately, detects no token again, redirects to `/home` again, and so on forever → **stack overflow / infinite redirect loop**.

### 2. Corrected component

```jsx
// PrivateRoute.jsx
import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const PrivateRoute = () => {
  const token = localStorage.getItem("token");

  if (!token) {
    // Redirect unauthenticated users to /login, NOT /home
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default PrivateRoute;
```

**Key fix:** change `to="/home"` → `to="/login"`.

---

## Exercise 2 – Implementing a Role-Based Route Guard (Routing)

```jsx
// src/components/AdminRoute.jsx
import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const AdminRoute = () => {
  const raw = localStorage.getItem("user");

  // No user at all → go to login
  if (!raw) return <Navigate to="/login" replace />;

  const user = JSON.parse(raw);

  // Authenticated but not admin → go to unauthorized page
  if (user.role !== "admin") return <Navigate to="/unauthorized" replace />;

  return <Outlet />;
};

export default AdminRoute;
```

**Router usage:**

```jsx
<Route element={<AdminRoute />}>
  <Route path="/admin/add-movie" element={<AddMoviePage />} />
</Route>
```

---

## Exercise 3 – Passing and Recovering Safe Transition State (Routing)

```jsx
// src/pages/MovieDetailsPage.jsx
import React from "react";
import { useLocation, useParams } from "react-router-dom";

const MovieDetailsPage = () => {
  const location = useLocation();
  const { movieId } = useParams();

  // Safely access nested optional state
  const movie = location.state?.movie;

  if (!movie) {
    return <p>Loading from fallback database...</p>;
    // In a real app you would useEffect + fetch by movieId here
  }

  return (
    <div>
      <h1>{movie.title}</h1>
      <p>{movie.overview}</p>
    </div>
  );
};

export default MovieDetailsPage;
```

**Passing state when navigating from a card:**

```jsx
import { useNavigate } from "react-router-dom";

const navigate = useNavigate();
navigate(`/movie/${movie.id}`, { state: { movie } });
```

---

## Exercise 4 – Implementing Public-Only Guest Routes (Routing)

```jsx
// src/components/PublicRoute.jsx
import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const PublicRoute = () => {
  const token = localStorage.getItem("token");

  // Already logged in → bounce to home
  return token ? <Navigate to="/home" replace /> : <Outlet />;
};

export default PublicRoute;
```

**Router usage:**

```jsx
<Route element={<PublicRoute />}>
  <Route path="/login"    element={<LoginPage />} />
  <Route path="/register" element={<RegisterPage />} />
</Route>
```

---

## Exercise 5 – Context State Loss on Form Interaction (Context API)

### 1. Why the bug occurs

Each `return` in the reducer returns a **brand-new object** containing only the keys that are explicitly listed. When `SET_LOADING` fires, it returns `{ isLoading: action.payload }` – a fresh object with no `user` or `isAuthenticated` keys, effectively deleting them.

### 2. Fixed reducer

```javascript
// AppStateReducer.js
export const AppStateReducer = (state, action) => {
  switch (action.type) {
    case "SET_USER":
      return {
        ...state,               // ← preserve all existing keys
        user: action.payload,
        isAuthenticated: true,
      };
    case "SET_LOADING":
      return {
        ...state,               // ← preserve all existing keys
        isLoading: action.payload,
      };
    default:
      return state;
  }
};
```

The spread operator `...state` copies every existing field before overwriting only the targeted key.

---

## Exercise 6 – The "No Context Provider" Crash (Context API)

### 1. Why it happens

`useContext(AppStateContext)` returns `undefined` when the component that calls the hook is **not wrapped** inside `<AppStateProvider>`. The developer forgot to add `<AppStateProvider>` to the component tree (usually in `index.js` or `App.js`).

### 2. Safe hook with a developer-friendly error

```javascript
// hooks/useAppStateContext.js
import { useContext } from "react";
import { AppStateContext } from "../context/AppStateProvider";

export const useAppStateContext = () => {
  const context = useContext(AppStateContext);

  if (context === undefined || context === null) {
    throw new Error(
      "useAppStateContext must be used within an AppStateProvider. " +
      "Wrap your component tree with <AppStateProvider>."
    );
  }

  return context;
};
```

**Fix in `index.js` / `App.js`:**

```jsx
import { AppStateProvider } from "./context/AppStateProvider";

root.render(
  <AppStateProvider>
    <App />
  </AppStateProvider>
);
```

---

## Exercise 7 – Dispatching Actions from Async Events in Context (Context API)

```jsx
// LoginForm.jsx
import React, { useState } from "react";
import { useAppStateContext } from "../hooks/useAppStateContext";
import axios from "axios";

const LoginForm = () => {
  const { dispatch } = useAppStateContext();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      // 1. POST credentials to the backend
      const response = await axios.post("http://localhost:8080/users/login", {
        email,
        password,
      });

      const payload = {
        token: response.data.token,
        username: response.data.username,
      };

      // 2. Dispatch "Login" action to update global context state
      dispatch({ type: "Login", payload });

      // 3. Persist user data in localStorage
      localStorage.setItem("user", JSON.stringify(payload));

    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
      />
      {error && <p style={{ color: "red" }}>{error}</p>}
      <button type="submit">Login</button>
    </form>
  );
};

export default LoginForm;
```

---

## Exercise 8 – Reacting to Context Logouts Globally (Context API)

```javascript
// Inside AppStateReducer.js
case "Logout":
  // 1. Clean up localStorage so the session is truly gone
  localStorage.removeItem("user");
  localStorage.removeItem("token");

  // 2. Reset the in-memory auth state
  return {
    ...state,
    isAuthenticated: false,
    user: null,
  };
```

> **Why both are needed:** Redux / Context state lives only in memory and is cleared on page reload. Without cleaning `localStorage`, the state is wiped from memory but the token survives a refresh – re-authenticating the user automatically.

---

## Exercise 9 – Stale Redux UI State After Action Success (RTK)

```javascript
// commentSlice.js – fixed extraReducers
extraReducers: (builder) => {
  builder
    .addCase(addComment.pending, (state) => {
      state.status = "loading";
    })
    .addCase(addComment.fulfilled, (state, action) => {
      state.status = "success";
      // Push the new comment from the server into the local array
      state.comments.push(action.payload.comment);
    })
    .addCase(addComment.rejected, (state, action) => {
      state.status = "error";
      state.error = action.error.message;
    });
},
```

RTK uses Immer under the hood, so `state.comments.push(...)` is safe and triggers a re-render for all components subscribed to `state.comments`.

---

## Exercise 10 – Race Condition in Async Thunks (RTK)

### Explanation

When multiple thunks are in-flight simultaneously, whichever one resolves **last** wins and overwrites the others – regardless of dispatch order. The fix is to store results keyed by category so each response always goes to the right slot.

### Implementation – object map strategy

**Slice:**

```javascript
// moviesSlice.js
initialState: {
  moviesByCategory: {},   // { comedy: [...], horror: [...] }
  status: "idle",
  error: null,
},

// Thunk
export const getMoviesByCategory = createAsyncThunk(
  "movies/byCategory",
  async (category) => {
    const response = await axios.get(`/api/movies?category=${category}`);
    return { category, movies: response.data };
  }
);

// Builder case
.addCase(getMoviesByCategory.fulfilled, (state, action) => {
  const { category, movies } = action.payload;
  state.status = "success";
  // Each category gets its own slot – no overwriting
  state.moviesByCategory[category] = movies;
})
```

**Selector:**

```javascript
export const selectMoviesByCategory = (category) => (state) =>
  state.movies.moviesByCategory[category] ?? [];
```

---

## Exercise 11 – Direct State Mutation Crash in RTK Selector (RTK)

### 1. Why the error occurs

Redux Toolkit wraps the state in an **Immer Proxy** that makes it deeply **read-only** outside of reducer functions. `Array.prototype.sort()` sorts **in place** (mutates the original array), so calling it directly on `state.comments.comments` triggers Immer's read-only protection and throws `TypeError: Cannot assign to read only property`.

### 2. Fixed selector

```javascript
export const selectSortedComments = (state) => {
  const comments = state.comments.comments;

  // Create a shallow copy first, then sort the copy
  return [...comments].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
};
```

The spread `[...comments]` creates a **new array** that is mutable, leaving the original Redux state untouched.

---

## Exercise 12 – Proper Error Extraction in Async Thunks (RTK)

```javascript
export const fetchTodoById = createAsyncThunk(
  "todos/fetchById",
  async (todoId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/todos/${todoId}`);
      return response.data;
    } catch (error) {
      // Extract the server-provided message and pass it to the rejected action
      const message =
        error.response?.data?.message || error.message || "Unknown error";
      return rejectWithValue(message);
    }
  }
);
```

**Slice – reading the custom error:**

```javascript
.addCase(fetchTodoById.rejected, (state, action) => {
  state.status = "failed";
  // action.payload is now the string we passed to rejectWithValue
  state.error = action.payload;
})
```

---

## Exercise 13 – Implementing a Toggle Action in RTK (RTK)

```javascript
// todoSlice.js
import { createSlice } from "@reduxjs/toolkit";

const todoSlice = createSlice({
  name: "todos",
  initialState: { list: [] },
  reducers: {
    toggleTodo(state, action) {
      const id = action.payload;
      // Find the matching todo and flip its completed flag
      const todo = state.list.find((item) => item.id === id);
      if (todo) {
        todo.completed = !todo.completed; // Immer makes this mutation safe
      }
    },
  },
});

export const { toggleTodo } = todoSlice.actions;
export default todoSlice.reducer;
```

**Usage:**

```jsx
dispatch(toggleTodo(todo.id));
```

---

## Exercise 14 – Expired Token in Header (Axios Interceptors)

### 1. Why the token is stale

The `Authorization` header is set **once** when `axios.create()` is called at module load time. JavaScript evaluates `JSON.parse(localStorage.getItem('user'))?.token` at that exact moment. If the user was not logged in yet (or just logged in after the module loaded), the token captured is `undefined` and never updates.

### 2. Fix – Request Interceptor

```javascript
// src/api/movieApi.js
import axios from "axios";

export const movieApi = axios.create({
  baseURL: "http://localhost:8080",
});

// Dynamically attach the freshest token before every request
movieApi.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user?.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);
```

Now every request reads the token from `localStorage` at dispatch time, never from a stale closure.

---

## Exercise 15 – Silent Refresh on 401 Unauthorized (Axios Interceptors)

```javascript
// src/api/movieApi.js (continued)
movieApi.interceptors.response.use(
  (response) => response, // Pass successful responses through unchanged

  (error) => {
    if (error.response?.status === 401) {
      // Clear the invalid session
      localStorage.removeItem("user");
      localStorage.removeItem("token");

      // Force the user back to the login page
      // (window.location works everywhere; use a router navigate utility if available)
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);
```

> **Tip:** If you have access to the Redux store here, also dispatch a `logout()` action so in-memory state stays in sync with `localStorage`.

---

## Exercise 16 – Handling Double Submit Race Conditions (HTTP Requests)

```jsx
// CommentForm.jsx
import React, { useState } from "react";
import axios from "axios";

const CommentForm = ({ movieId }) => {
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false); // ← new state

  const onSubmit = async (e) => {
    e.preventDefault();
    if (loading) return; // Guard against programmatic double-calls too

    setLoading(true);
    try {
      await axios.post(`/comments/${movieId}`, { comment });
      setComment("");
    } catch (err) {
      console.error("Failed to submit comment:", err);
    } finally {
      setLoading(false); // Always re-enable the button
    }
  };

  return (
    <form onSubmit={onSubmit}>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        disabled={loading}
      />
      <button type="submit" disabled={loading}>
        {loading ? "Posting..." : "Post"}
      </button>
    </form>
  );
};

export default CommentForm;
```

The `disabled={loading}` attribute prevents the button from being clicked while a request is in flight, eliminating the duplicate POST.

---

## Exercise 17 – Global Request Rate Limiting / Debounce (HTTP Requests)

```jsx
// MovieSearch.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";

const MovieSearch = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    // Schedule the fetch 500 ms after the user stops typing
    const timer = setTimeout(async () => {
      try {
        const res = await axios.get(`/movies/search?query=${query}`);
        setResults(res.data);
      } catch (err) {
        console.error("Search failed:", err);
      }
    }, 500);

    // Cleanup: cancel the previous timer when query changes before 500 ms
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search movies..."
      />
      <ul>
        {results.map((movie) => (
          <li key={movie.id}>{movie.title}</li>
        ))}
      </ul>
    </div>
  );
};

export default MovieSearch;
```

`clearTimeout` in the `useEffect` cleanup cancels any pending timer whenever `query` changes before 500 ms elapses, so only the **final** value triggers a network call.

---

## Exercise 18 – Theme Context Switcher (Dark/Light Mode)

```javascript
// src/context/ThemeContext.js
import React, { createContext, useState, useEffect, useContext } from "react";

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  // 1. Initialize from localStorage, falling back to "dark"
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "dark"
  );

  // 2. Apply the class to document.body and persist whenever theme changes
  useEffect(() => {
    document.body.classList.remove("light", "dark");
    document.body.classList.add(theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // 3. Toggle between the two values
  const toggleTheme = () =>
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  // 4. Expose theme + toggleTheme to all children
  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Convenience hook
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
```

**Wrap the app:**

```jsx
// index.js
import { ThemeProvider } from "./context/ThemeContext";

root.render(
  <ThemeProvider>
    <App />
  </ThemeProvider>
);
```

**Toggle button:**

```jsx
const { theme, toggleTheme } = useTheme();
<button onClick={toggleTheme}>
  Switch to {theme === "dark" ? "Light" : "Dark"} Mode
</button>
```

**CSS variables (index.css):**

```css
:root {
  --bg-color: #ffffff;
  --text-color: #111111;
}

body.dark {
  --bg-color: #121212;
  --text-color: #f1f1f1;
}

body {
  background-color: var(--bg-color);
  color: var(--text-color);
  transition: background-color 0.3s ease, color 0.3s ease;
}
```
