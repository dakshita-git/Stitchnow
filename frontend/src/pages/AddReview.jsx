import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Star } from "lucide-react";
import api from "../services/api";
import Field from "../components/ui/Field";
import { Alert, PageHeader, SubmitButton } from "../components/ui/Feedback";

export default function AddReview() {
  const { boutiqueId } = useParams();
  const navigate = useNavigate();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const submitReview = async (e) => {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      await api.post("/reviews", { boutique: boutiqueId, rating: Number(rating), comment });
      navigate(`/boutiques/${boutiqueId}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not add review");
    } finally {
      setSending(false);
    }
  };

  return (
    <main>
      <PageHeader title="Add a" script="review" lead="Tell others how your order went." />
      <div className="sn-container sn-page narrow">
        <form className="panel stack" onSubmit={submitReview}>
          <fieldset className="stars">
            <legend>Rating</legend>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className={n <= rating ? "is-on" : ""}>
                <input type="radio" name="rating" className="sr-only" value={n} checked={Number(rating) === n} onChange={() => setRating(n)} />
                <Star size={32} strokeWidth={1.25} aria-hidden="true" />
                <span className="sr-only">{n} {n === 1 ? "star" : "stars"}</span>
              </label>
            ))}
          </fieldset>
          <Field label="Comment" optional as="textarea" rows="5" value={comment} onChange={(e) => setComment(e.target.value)} />
          <Alert>{error}</Alert>
          <SubmitButton busy={sending} busyLabel="Sending review">Submit review</SubmitButton>
        </form>
      </div>
    </main>
  );
}
