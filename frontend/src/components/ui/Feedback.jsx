import { Link, useLocation } from "react-router-dom";
import { AlertCircle, CheckCircle2, LoaderCircle, Lock } from "lucide-react";

export function SubmitButton({ busy, busyLabel, children, className = "", ...props }) {
  return (
    <button type="submit" className={`sn-btn sn-btn--busy-safe ${busy ? "is-busy" : ""} ${className}`} disabled={busy || props.disabled} aria-busy={busy} {...props}>
      <span className="sn-btn__label">{children}</span>
      {busy && (
        <span className="sn-btn__spinner">
          <LoaderCircle size={20} className="sn-spin" aria-hidden="true" />
          <span className="sr-only">{busyLabel || "Working"}</span>
        </span>
      )}
    </button>
  );
}

export function Alert({ type = "error", children }) {
  if (!children) return null;
  const Icon = type === "success" ? CheckCircle2 : AlertCircle;
  return (
    <p className={`sn-alert sn-alert--${type}`} role={type === "success" ? "status" : "alert"}>
      <Icon size={20} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export function State({ icon: Icon, title, children, action }) {
  return (
    <div className="sn-state">
      {Icon && <Icon size={36} strokeWidth={1.25} aria-hidden="true" />}
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function SignIn({ title, children }) {
  const { pathname } = useLocation();
  return (
    <main className="sn-page sn-container">
      <State icon={Lock} title={title} action={<Link className="sn-btn" to="/login" state={{ from: pathname }}>Log in</Link>}>
        {children}
      </State>
    </main>
  );
}

export function Skeletons({ count = 3, className = "sk-row", label = "Loading" }) {
  return (
    <div className="sk-list" role="status">
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`sn-shimmer ${className}`} aria-hidden="true" />
      ))}
    </div>
  );
}

export function PageHeader({ title, script, lead, back, children }) {
  return (
    <header className="sn-pagehead">
      <div className="sn-container">
        {back}
        <h1>
          {title} {script && <span>{script}</span>}
        </h1>
        {lead && <p>{lead}</p>}
        {children}
      </div>
    </header>
  );
}
