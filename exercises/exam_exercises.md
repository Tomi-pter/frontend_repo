# Exam Exercises for Movies App

Below are **15 independent scenarios** covering routing, Context API, Redux Toolkit, HTTP requests, and a dark/light mode switcher. Each scenario can be given as a separate question in an exam sandbox. Implement the requested feature or fix the bug as described.

---

1. **Private Route Guard**
   - *Task*: Implement a `PrivateRoute` component that redirects unauthenticated users to `/login`. Use the existing `useAuth` hook from `src/context/AuthContext.js`.
   - *Hint*: Use `<Navigate to="/login" replace />` from `react-router-dom`.
   - *Success Criteria*: Accessing `/home` without auth should render the login page.

2. **Public Route Redirection**
   - *Task*: Create a `PublicRoute` component that redirects authenticated users away from `/login` to `/home`.
   - *Hint*: Leverage the same `useAuth` hook.
   - *Success Criteria*: Authenticated users navigating to `/login` should be auto‑redirected to `/home`.

3. **Dynamic Category Route**
   - *Task*: Add a route `/category/:genre` that loads a `CategoryPage` component and fetches movies for the given genre using an async thunk.
   - *Hint*: Use `useParams` and dispatch `fetchMoviesByGenre`.

4. **Context API – Theme Provider**
   - *Task*: Implement a `ThemeContext` that provides a `theme` (`'light'` | `'dark'`) and a `toggleTheme` function.
   - *Hint*: Store the theme in `localStorage` to persist across reloads.
   - *Success Criteria*: A button toggles the UI between dark and light mode.

5. **Redux Toolkit Slice – Movies**
   - *Task*: Create a `moviesSlice` with state `{ list: [], status: 'idle', error: null }`.
   - *Include*: `fetchMovies` async thunk that GETs `/api/movies`.
   - *Reducers*: `setMovies`, `clearMovies`.
   - *Success Criteria*: Dispatching `fetchMovies` populates `state.movies.list`.

6. **Add to Favorites Reducer**
   - *Task*: Extend `moviesSlice` with a `favorites` array and a reducer `toggleFavorite(movieId)`.
   - *Hint*: Use `immer` logic to add/remove id.

7. **Bug – Stale State in Async Thunk**
   - *Scenario*: The `fetchMovieDetails` thunk uses `state.auth.token` but the token is outdated after a refresh.
   - *Task*: Refactor the thunk to retrieve the latest token from `getState()` right before the request.

8. **HTTP Request – Error Handling**
   - *Task*: Modify `fetchMovies` thunk to handle HTTP 401 by dispatching `auth/logout` and navigating to `/login`.
   - *Hint*: Use `rejectWithValue`.

9. **Optimistic UI Update**
   - *Task*: Implement optimistic update for adding a comment on `MovieDetailsPage`. Update the UI before the POST completes, rollback on failure.

10. **Context vs Redux – When to Use**
    - *Question*: Write a short explanation (150‑200 words) describing situations where Context API is preferable over Redux Toolkit in this app.

11. **Protected Nested Routes**
    - *Task*: Create a nested route `/admin/*` that is only accessible to users with `role === 'admin'`.
    - *Hint*: Extend `PrivateRoute` to accept a `requiredRole` prop.

12. **Custom Hook – useFetch**
    - *Task*: Write a reusable hook `useFetch(url)` that returns `{ data, loading, error }` and supports aborting the request on component unmount.

13. **Dark Mode – CSS Variables**
    - *Task*: Implement dark mode using CSS custom properties (`--bg-color`, `--text-color`) that switch values based on the `ThemeContext`.
    - *Success Criteria*: All pages reflect the theme change without page reload.

14. **Route Params Validation**
    - *Scenario*: The `MovieDetailsPage` receives an invalid `movieId` (e.g., non‑numeric). It currently crashes.
    - *Task*: Add validation that redirects to a `NotFoundPage` when `movieId` fails a regex `/^\d+$/`.

15. **Testing – Redux Slice**
    - *Task*: Write a Jest test for `moviesSlice` ensuring that `toggleFavorite` correctly adds and removes a movie ID.
    - *Hint*: Use `createSlice` and `reducer` directly.

---

*Feel free to expand any scenario with additional constraints (e.g., unit tests, TypeScript typings) to suit the exam level.*
