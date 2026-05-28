import { useDispatch, useSelector } from "react-redux";
import { deleteTodo, updateTodo, getTodosStatus } from "../slices/todoSlice";
import { useState } from "react";

const TodoItem = ({ todo, index }) => {
  const dispatch = useDispatch();
  const status = useSelector(getTodosStatus);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo);

  const handleDelete = () => {
    dispatch(deleteTodo(index));
  };

  const handleEdit = () => {
    if (isEditing && editText.trim()) {
      dispatch(updateTodo({ index, todoText: editText }));
      setIsEditing(false);
    } else {
      setIsEditing(!isEditing);
    }
  };

  return (
    <div className="todo-item">
      {isEditing ? (
        <input
          type="text"
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          className="todo-edit-input"
        />
      ) : (
        <span className="todo-text">{todo}</span>
      )}
      <div className="todo-actions">
        <button
          onClick={handleEdit}
          disabled={status === "loading"}
          className="edit-btn"
        >
          {isEditing ? "Save" : "Edit"}
        </button>
        <button
          onClick={handleDelete}
          disabled={status === "loading"}
          className="delete-btn"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default TodoItem;
