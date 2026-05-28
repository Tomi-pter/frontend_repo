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
  getMovieById: (id) => `/movies/${id}`,
};

export const commentRequests = {
  getCommentsByMovieId: (movieId) => `/comments/${movieId}`,
  addComment: (movieId) => `/comments/${movieId}`,
};

export const ratingRequests = {
  addRating: (movieId) => `/ratings/${movieId}`,
};

export const todoRequests = {
  getTodos: "/todos",
  addTodo: "/todos/add",
  getTodoByIndex: (index) => `/todos/${index}`,
  updateTodo: (index) => `/todos/${index}`,
  deleteTodo: (index) => `/todos/${index}`,
};
