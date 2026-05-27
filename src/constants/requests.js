export const userRequests = {
  login: "/users/login",
  logout: "/users/logout",
  register: "/users/register",
};

export const movieRequests = {
  fetchAllMovies: "/movies",
  fetchNetflixOriginals: "/movies?category=Netflix Originals",
  fetchMoviesByCategory: (category) => `/movies?category=${category}`,
  getCategoryList: "/movies/categories",
  addMovie: "/movies/add",
};
