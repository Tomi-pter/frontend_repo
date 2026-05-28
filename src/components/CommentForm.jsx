import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addComment, getCommentsByMovieId } from "../slices/commentSlice";
import { getCommentsStatus } from "../slices/commentSlice";
import { useAppStatContext } from "../hooks/useAppStateContext";

const CommentForm = ({ movieId }) => {
  const dispatch = useDispatch();
  const status = useSelector(getCommentsStatus);
  const { appState } = useAppStatContext();
  const currentUsername = appState?.user?.username || "";

  const [formData, setFormData] = useState({
    title: "",
    username: currentUsername,
    comment: "",
    rating: 0,
  });

  useEffect(() => {
    if (currentUsername) {
      setFormData((prev) => ({
        ...prev,
        username: currentUsername,
      }));
    }
  }, [currentUsername]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "rating" ? parseInt(value) : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      formData.title &&
      formData.username &&
      formData.comment &&
      formData.rating
    ) {
      dispatch(addComment({ movieId, commentData: formData })).then(() => {
        dispatch(getCommentsByMovieId(movieId));
      });
      setFormData({ title: "", username: currentUsername, comment: "", rating: 0 });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="comment-form">
      <h3>Add a Comment</h3>
      <input
        type="text"
        name="title"
        placeholder="Comment Title"
        value={formData.title}
        onChange={handleChange}
        required
      />
      <input
        type="text"
        name="username"
        placeholder="Your Name"
        value={formData.username}
        readOnly
        required
        style={{ opacity: 0.7, cursor: "not-allowed" }}
      />
      <textarea
        name="comment"
        placeholder="Your Comment"
        value={formData.comment}
        onChange={handleChange}
        rows="4"
        required
      />
      <select
        name="rating"
        value={formData.rating}
        onChange={handleChange}
        required
      >
        <option value={0}>Select Rating</option>
        <option value={1}>1 Star</option>
        <option value={2}>2 Stars</option>
        <option value={3}>3 Stars</option>
        <option value={4}>4 Stars</option>
        <option value={5}>5 Stars</option>
      </select>
      <button type="submit" disabled={status === "loading"}>
        {status === "loading" ? "Posting..." : "Post Comment"}
      </button>
    </form>
  );
};

export default CommentForm;
