import { Check } from "lucide-react";
import { ORDER_STAGES } from "../../utils/catalog";

export default function StageTracker({ status }) {
  const current = ORDER_STAGES.indexOf(status);

  return (
    <div className="stages">
      <p className="stages__summary">
        Stage {current + 1} of {ORDER_STAGES.length}: <strong>{status}</strong>
      </p>
      <div className="stages__bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${(current + 1) / ORDER_STAGES.length})` }} />
      </div>
      <details>
        <summary>All stages</summary>
        <ol>
          {ORDER_STAGES.map((stage, i) => {
            // Alteration only happens when needed, so passing it by does not mean it was done.
            const conditional = stage === "Alteration" && i !== current;
            const done = i <= current && !conditional;
            return (
              <li
                key={stage}
                className={`${done ? "is-done" : ""} ${i === current ? "is-current" : ""}`}
                aria-current={i === current ? "step" : undefined}
                style={{ "--i": i }}
              >
                <span className="stages__dot">{done && <Check size={12} aria-hidden="true" />}</span>
                {stage}
                {conditional && <small> (if needed)</small>}
                {done && i !== current && <span className="sr-only"> completed</span>}
              </li>
            );
          })}
        </ol>
      </details>
    </div>
  );
}
