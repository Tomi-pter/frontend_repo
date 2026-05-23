import React from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import "../styles/DynamicForm.css";

const DynamicForm = ({
  fields = [],
  layout = { columns: 2, gap: "16px" },
  onSubmit = (values) => console.log("Submitted:", values),
  submitLabel = "Submit",
}) => {
  const initialValues = {};
  fields.forEach((f) => {
    initialValues[f.name] =
      f.defaultValue !== undefined
        ? f.defaultValue
        : f.type === "checkbox"
          ? false
          : "";
  });

  const shape = {};
  fields.forEach((f) => {
    let validator = f.type === "checkbox" ? Yup.boolean() : Yup.string();

    if (f.type === "email") {
      validator = validator.email("Invalid email format");
    }

    if (f.required) {
      if (f.type === "checkbox") {
        validator = validator.oneOf([true], `${f.label || f.name} is required`);
      } else {
        validator = validator.required(`${f.label || f.name} is required`);
      }
    }

    if (f.validation?.minLength) {
      validator = validator.min(
        f.validation.minLength,
        `${f.label || f.name} must be at least ${f.validation.minLength} characters`,
      );
    }

    shape[f.name] = validator;
  });
  const validationSchema = Yup.object().shape(shape);

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit,
  });

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: `repeat(${layout.columns || 1}, 1fr)`,
    gap: layout.gap || "16px",
  };

  return (
    <div className="df-container">
      <form onSubmit={formik.handleSubmit}>
        <div className="df-form-grid" style={gridStyle}>
          {fields.map((f) => {
            const isTouched = formik.touched[f.name];
            const error = formik.errors[f.name];
            const hasError = isTouched && error;

            const fieldStyle = {
              gridColumn: f.gridColumn || "span 1",
            };

            if (f.type === "checkbox") {
              return (
                <div
                  key={f.name}
                  className="df-field-group df-checkbox-group"
                  style={fieldStyle}
                >
                  <input
                    id={f.name}
                    name={f.name}
                    type="checkbox"
                    className="df-checkbox-input"
                    checked={formik.values[f.name]}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  <label htmlFor={f.name} className="df-checkbox-label">
                    {f.label}
                  </label>
                  {hasError && <div className="df-error-message">{error}</div>}
                </div>
              );
            }

            return (
              <div key={f.name} className="df-field-group" style={fieldStyle}>
                {f.label && (
                  <label htmlFor={f.name} className="df-label">
                    {f.label} {f.required && "*"}
                  </label>
                )}

                {f.type === "textarea" ? (
                  <textarea
                    id={f.name}
                    name={f.name}
                    placeholder={f.placeholder || ""}
                    className="df-textarea"
                    rows={4}
                    value={formik.values[f.name]}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                ) : f.type === "select" ? (
                  <select
                    id={f.name}
                    name={f.name}
                    className="df-select"
                    value={formik.values[f.name]}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  >
                    {f.options?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={f.name}
                    name={f.name}
                    type={f.type || "text"}
                    placeholder={f.placeholder || ""}
                    className="df-input"
                    value={formik.values[f.name]}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                )}

                {hasError && <div className="df-error-message">{error}</div>}
              </div>
            );
          })}
        </div>

        <button
          type="submit"
          className="df-submit-btn"
          disabled={formik.isSubmitting}
        >
          {submitLabel}
        </button>
      </form>
    </div>
  );
};

export default DynamicForm;
