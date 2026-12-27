export default function SectionHeading({ id, eyebrow, title }) {
  return (
    <div className="sn-heading">
      <p className="sn-eyebrow">{eyebrow}</p>
      <h2 id={id}>{title}</h2>
      <svg className="sn-stitch" viewBox="0 0 72 10" aria-hidden="true">
        <path d="M2 5 Q 20 0 36 5 T 70 5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 4" strokeLinecap="round" />
      </svg>
    </div>
  );
}
