import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addRating, getRatingsStatus } from "../slices/ratingSlice";

const RatingForm = ({ movieId }) => {
  const dispatch = useDispatch();
  const status = useSelector(getRatingsStatus);
  const [rating, setRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const handleRatingChange = (value) => {
    setRating(value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (rating > 0) {
      dispatch(addRating({ movieId, rating }));
      setRating(0);
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rating-form">
      <h3>Rate this Movie</h3>
      <div className="rating-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={`star ${rating >= star ? "active" : ""}`}
            onClick={() => handleRatingChange(star)}
          >
            ⭐
          </button>
        ))}
      </div>
      <p className="rating-value">
        {rating > 0 ? `${rating} Stars` : "Not rated"}
      </p>
      <button type="submit" disabled={status === "loading" || rating === 0}>
        {status === "loading" ? "Submitting..." : "Submit Rating"}
      </button>
      {submitted && <p className="success-message">Rating submitted!</p>}
    </form>
  );
};

export default RatingForm;
