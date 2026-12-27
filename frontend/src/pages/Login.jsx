import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Lock, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/ui/AuthLayout";
import Field from "../components/ui/Field";
import { Alert, SubmitButton } from "../components/ui/Feedback";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate(from || "/boutiques");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" lead="Log in to manage bookings, chat and track your orders.">
      <Alert>{error}</Alert>
      <form className="stack" onSubmit={submit}>
        <Field label="Email address" type="email" icon={Mail} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Field label="Password" type="password" icon={Lock} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <SubmitButton busy={loading} busyLabel="Signing in">Log in</SubmitButton>
      </form>
      <p className="auth__alt">
        New to StitchNow? <Link className="text-link" to="/register">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
