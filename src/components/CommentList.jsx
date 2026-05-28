import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getCommentsByMovieId,
  selectAllComments,
  getCommentsStatus,
} from "../slices/commentSlice";

const CommentList = ({ movieId }) => {
  const dispatch = useDispatch();
  const comments = useSelector(selectAllComments);
  const status = useSelector(getCommentsStatus);

  useEffect(() => {
    if (movieId) {
      dispatch(getCommentsByMovieId(movieId));
    }
  }, [dispatch, movieId]);

  if (status === "loading") {
    return <div className="comments-list loading">Loading reviews...</div>;
  }

  if (comments.length === 0) {
    return <div className="comments-list empty">No reviews yet. Be the first to add one!</div>;
  }

  return (
    <div className="comments-list">
      <h3>Reviews & Comments ({comments.length})</h3>
      {comments.map((comment, index) => {
        const commentDate = comment.createdAt || comment.creation_date || new Date().toISOString();
        const formattedDate = new Date(commentDate).toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        });

        return (
          <div key={index} className="comment">
            <h4 className="comment-title">{comment.title}</h4>
            <div className="comment-box">
              <p className="comment-text">{comment.comment}</p>
              <div className="comment-footer">
                <div className="comment-info">
                  <span className="comment-author">by {comment.username}</span>
                  <span className="comment-date">{formattedDate}</span>
                </div>
                <div className="comment-rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={comment.rating >= star ? "red-star" : "star"}
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CommentList;
