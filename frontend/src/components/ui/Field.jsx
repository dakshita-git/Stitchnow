import { useId, useState } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";

/* Labelled control with inline validation (native constraints, shown next to the field on blur and submit). */
export default function Field({ label, hint, optional, as = "input", type = "text", icon: Icon, children, onChange, ...props }) {
  const id = useId();
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(false);
  const Control = as;
  const isPassword = type === "password";
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;

  const check = (e) => setError(e.target.validity.valid ? "" : e.target.validationMessage);

  return (
    <div className={`sn-field ${error ? "has-error" : ""}`}>
      <label htmlFor={id}>
        {label} {optional && <span className="sn-field__optional">(optional)</span>}
      </label>
      <div className="sn-field__control">
        {Icon && <Icon size={18} strokeWidth={1.75} aria-hidden="true" />}
        <Control
          id={id}
          type={as === "input" ? (isPassword && visible ? "text" : type) : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onBlur={check}
          onInvalid={(e) => {
            e.preventDefault();
            check(e);
            if (e.target.form?.querySelector("input:invalid, select:invalid, textarea:invalid") === e.target) e.target.focus();
          }}
          onChange={(e) => {
            if (error) check(e);
            onChange?.(e);
          }}
          {...props}
        >
          {children}
        </Control>
        {isPassword && (
          <button type="button" className="sn-icon-btn" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible((v) => !v)}>
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {hint && <p className="sn-field__hint" id={`${id}-hint`}>{hint}</p>}
      {error && (
        <p className="sn-field__error" id={`${id}-error`}>
          <AlertCircle size={14} aria-hidden="true" /> {error}
        </p>
      )}
    </div>
  );
}
