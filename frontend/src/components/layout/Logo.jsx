import { Link } from "react-router-dom";

export default function Logo() {
  return (
    <Link className="sn-logo" to="/">
      <span className="sn-logo__word">
        Stitch<em>Now</em>
      </span>
      <span className="sn-logo__tag">Tailoring &amp; Boutiques</span>
    </Link>
  );
}
