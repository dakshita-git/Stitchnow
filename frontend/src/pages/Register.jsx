import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Lock, Mail, Phone, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/ui/AuthLayout";
import Field from "../components/ui/Field";
import { Alert, SubmitButton } from "../components/ui/Feedback";

const roles = [
  { value: "customer", label: "Customer", text: "Book tailoring services", icon: User },
  { value: "boutiqueOwner", label: "Boutique owner", text: "List and manage services", icon: Building2 },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", role: "customer" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form);
      navigate(form.role === "boutiqueOwner" ? "/dashboard" : "/boutiques");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" lead="Book a boutique, or list your own.">
      <Alert>{error}</Alert>
      <form className="stack" onSubmit={handleSubmit}>
        <fieldset className="roles">
          <legend>I want to join as</legend>
          {roles.map(({ value, label, text, icon: Icon }) => (
            <label key={value} className="role">
              <input type="radio" name="role" value={value} checked={form.role === value} onChange={handleChange} />
              <Icon size={22} strokeWidth={1.5} aria-hidden="true" />
              <strong>{label}</strong>
              <small>{text}</small>
            </label>
          ))}
        </fieldset>
        <Field label="Full name" name="name" icon={User} autoComplete="name" value={form.name} onChange={handleChange} required />
        <Field label="Email address" name="email" type="email" icon={Mail} autoComplete="email" value={form.email} onChange={handleChange} required />
        <Field label="Phone number" name="phone" type="tel" icon={Phone} autoComplete="tel" value={form.phone} onChange={handleChange} required />
        <Field label="Password" name="password" type="password" icon={Lock} autoComplete="new-password" minLength="6" hint="At least 6 characters" value={form.password} onChange={handleChange} required />
        <SubmitButton busy={loading} busyLabel="Creating account">Create account</SubmitButton>
      </form>
      <p className="auth__alt">
        Already have an account? <Link className="text-link" to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
}
