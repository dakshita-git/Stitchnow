import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Image, MapPin, Phone, Store } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Field from "../components/ui/Field";
import { Alert, PageHeader, State, SubmitButton } from "../components/ui/Feedback";

export default function AddBoutique() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    description: "",
    phone: "",
    address: "",
    city: "",
    image: "",
    isAvailableForUrgentOrders: true,
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const isBoutiqueOwner =
    user?.role === "boutiqueOwner" || user?.role === "boutique";

  // User must be logged in first
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Only boutique owners should add a boutique
  if (!isBoutiqueOwner) {
    return (
      <main className="sn-page sn-container">
        <State icon={Store} title="Only boutique owners can add a boutique">Create a Boutique Owner account to list your tailoring business.</State>
      </main>
    );
  }

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      await api.post("/boutiques", form);

      setMessage("Boutique added successfully.");

      setTimeout(() => {
        navigate("/dashboard");
      }, 800);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not add boutique. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <PageHeader title="Add your" script="boutique" lead="Create a profile so customers can find and book you." />
      <div className="sn-container sn-page narrow">
        <form onSubmit={handleSubmit} className="panel stack">
          <Field label="Boutique name" icon={Store} name="name" value={form.name} onChange={handleChange} required />
          <div className="form-grid">
            <Field label="Phone number" icon={Phone} type="tel" name="phone" value={form.phone} onChange={handleChange} required />
            <Field label="City" icon={MapPin} name="city" value={form.city} onChange={handleChange} required />
          </div>
          <Field label="Photo URL" optional icon={Image} type="url" name="image" placeholder="https://" value={form.image} onChange={handleChange} />
          <Field label="Full address" as="textarea" rows="3" name="address" value={form.address} onChange={handleChange} required />
          <Field label="About your boutique" as="textarea" rows="5" name="description" placeholder="Bridal wear, blouse fitting, embroidery, alterations" value={form.description} onChange={handleChange} required />
          <label className="check">
            <input type="checkbox" name="isAvailableForUrgentOrders" checked={form.isAvailableForUrgentOrders} onChange={handleChange} />
            <span><strong>Accept urgent stitching orders</strong><small>Same-day or 24-hour requests</small></span>
          </label>
          <Alert type={message.includes("successfully") ? "success" : "error"}>{message}</Alert>
          <SubmitButton busy={loading} busyLabel="Adding boutique">Add boutique</SubmitButton>
        </form>
      </div>
    </main>
  );
}
