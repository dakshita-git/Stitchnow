import { useEffect, useState } from "react";
import { X } from "lucide-react";

/* Dismisses itself after 5 seconds; the timer pauses while hovered or focused. */
export default function Toast({ toast, onClose }) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [toast, paused]);

  return (
    <div
      className="sn-toast"
      role="status"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div>
        <strong>{toast.title}</strong>
        <p>{toast.message}</p>
      </div>
      <button type="button" className="sn-icon-btn" aria-label="Dismiss" onClick={onClose}>
        <X size={20} />
      </button>
    </div>
  );
}
