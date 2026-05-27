import React from "react";
import { Route, Routes } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import MovieDetailsPage from "./pages/MovieDetailsPage";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import PrivateRoute from "./routes/PrivateRoute";
import PublicRoute from "./routes/PublicRoute";
import CategoryPage from "./pages/CategoryPage";

const App = () => {
  return (
    <>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />{" "}
        </Route>{" "}
        <Route element={<PrivateRoute />}>
          <Route path="/home" element={<HomePage />} />{" "}
        </Route>{" "}
        <Route element={<PrivateRoute />}>
          <Route path="/movie/:movieId" element={<MovieDetailsPage />} />{" "}
        </Route>{" "}
        <Route element={<PrivateRoute />}>
          <Route path="/:category" element={<CategoryPage />} />{" "}
        </Route>{" "}
        <Route path="*" element={<NotFoundPage />} />{" "}
      </Routes>{" "}
    </>
  );
};

export default App;
