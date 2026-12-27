import { Link } from "react-router-dom";

export default function PaymentSuccess() {
  return (
    <main className="sn-page sn-container narrow">
      <div className="panel success">
        <svg className="success__check" viewBox="0 0 52 52" aria-hidden="true">
          <circle cx="26" cy="26" r="24" />
          <path d="M15 27l8 8 15-17" />
        </svg>
        <h1>Payment successful</h1>
        <p>The boutique has your order. Follow its progress and chat with them from My Orders.</p>
        <div className="actions">
          <Link className="sn-btn" to="/orders">View my orders</Link>
          <Link className="sn-btn sn-btn--outline" to="/">Back to home</Link>
        </div>
      </div>
    </main>
  );
}
