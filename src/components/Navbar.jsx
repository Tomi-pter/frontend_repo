import React, { useEffect, useState } from "react";
import { useAppStatContext } from "../hooks/useAppStateContext";
import { useNavigate } from "react-router-dom";
import "../styles/Navbar.css";
import { addMovie } from "../slices/movieSlice";
import { useDispatch } from "react-redux";

const Navbar = ({ categories }) => {
  const { appState, dispatch } = useAppStatContext();
  const navigate = useNavigate();
  const rtkDispatch = useDispatch();

  const [showDropDown, setShowDropDown] = useState(false);
  const [showCategoriesDropDown, setShowCategoriesDropDown] = useState(false);
  const [showAddMovieModal, setShowAddMovieModal] = useState(false);
  const [show, setShow] = useState(false);

  const [movieToAdd, setMovieToAdd] = useState({
    title: "tomiPeter",
    release_date: "2022-07-26T22:00:00.000Z",
    type: "Romance",
    author: "tomiProducer",
    poster:
      "https://image.tmdb.org/t/p/original//r7XifzvtezNt31ypvsmb6Oqxw49.jpg",
    backdrop_poster:
      "https://image.tmdb.org/t/p/original//7ef3yg5eCE6ZGKMsqUrfH8KdSMA.jpg",
    overview: "this is a new movie",
    creation_date: new Date(),
  });

  useEffect(() => {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 100) {
        setShow(true);
      } else {
        setShow(false);
      }
    });

    return window.removeEventListener("scroll", null);
  }, []);

  const handleCategoryClick = (event, category) => {
    event.preventDefault();
    navigate(`/${category}`);
  };

  const handleCategoryButtonClick = (event) => {
    event.preventDefault();
    setShowCategoriesDropDown(!showCategoriesDropDown);
  };

  const handleAddMovieButtonClick = (event) => {
    event.preventDefault();
    setShowAddMovieModal(!showAddMovieModal);
  };

  const handleAddMovieSubmit = (event) => {
    event.preventDefault();
    rtkDispatch(addMovie(movieToAdd));
    console.log(movieToAdd);
    setShowAddMovieModal(false);
  };

  const handleAvatarClick = (event) => {
    event.preventDefault();
    setShowDropDown(!showDropDown);
  };

  const handleLogout = (event) => {
    event.preventDefault();
    dispatch({
      type: "Logout",
    });
    navigate("/login");
  };

  return (
    <div className={`nav ${show && "nav_black"}`}>
      <img
        className="nav_logo"
        alt="Netflix Logo"
        src="https://upload.wikimedia.org/wikipedia/commons/7/7a/Logonetflix.png"
      />
      <img
        className="nav_avatar"
        onClick={(event) => handleAvatarClick(event)}
        src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR-yQFL1YOsN3esm6p1jB1HT-Q6qKtxtZqh9LGwMDIgDCy-p54eMf8jdGSN6yZUeySqseA&usqp=CAU"
        alt="Netflix avatar"
      />
      <button
        className="categories_button"
        onClick={(event) => handleCategoryButtonClick(event)}
      >
        categories
        {showCategoriesDropDown && (
          <div className="dropdown">
            {categories?.map((category) => (
              <span
                key={category}
                onClick={(event) => handleCategoryClick(event, category)}
              >
                {category}
              </span>
            ))}
          </div>
        )}
      </button>
      <div
        className="add_movie_button"
        onClick={handleAddMovieButtonClick}
        style={{ position: "fixed", top: "10px", right: "250px" }}
      >
        Add Movie
        {showAddMovieModal && (
          <div className="dropdown">
            <form>
              <input
                type="text"
                placeholder="Title"
                value={movieToAdd.title}
                disabled
              />
              <input
                type="text"
                placeholder="Release Date"
                value={movieToAdd.release_date}
                disabled
              />
              <input
                type="text"
                placeholder="Type"
                value={movieToAdd.type}
                disabled
              />
              <input
                type="text"
                placeholder="Author"
                value={movieToAdd.author}
                disabled
              />
              <input
                type="text"
                placeholder="Poster URL"
                value={movieToAdd.poster}
                disabled
              />
              <input
                type="text"
                placeholder="Backdrop Poster URL"
                value={movieToAdd.backdrop_poster}
                disabled
              />
              <textarea
                placeholder="Overview"
                value={movieToAdd.overview}
                disabled
              />
              <button type="submit" onClick={handleAddMovieSubmit}>
                Add Movie
              </button>
            </form>
          </div>
        )}
      </div>
      {showDropDown && (
        <div className="dropdown">
          <span>{appState?.user.username}</span>
          <span onClick={(event) => handleLogout(event)}>Logout</span>
        </div>
      )}
    </div>
  );
};

export default Navbar;
