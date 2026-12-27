import { useEffect, useState } from "react";
import { Camera, Heart, PackageCheck, User } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Field from "../components/ui/Field";
import { Alert, PageHeader, SignIn, SubmitButton } from "../components/ui/Feedback";
import { isOwnerRole } from "../utils/catalog";

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    profileImage: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [orderCount, setOrderCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        phone: user.phone || "",
        profileImage: user.profileImage || "",
      });

      setPreview(user.profileImage || "");
    }
  }, [user]);

  useEffect(() => {
    const loadProfileStats = async () => {
      try {
        const [ordersResponse, wishlistResponse] = await Promise.all([
          api.get("/bookings/my"),
          api.get("/wishlist"),
        ]);

        setOrderCount(ordersResponse.data?.length || 0);
        setWishlistCount(wishlistResponse.data?.length || 0);
      } catch (err) {
        console.log("Could not load profile stats");
      }
    };

    if (user) {
      loadProfileStats();
    }
  }, [user]);

  const uploadImage = async () => {
    if (!imageFile) return form.profileImage || "";

    const formData = new FormData();
    formData.append("image", imageFile);

    const { data } = await api.post("/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return data.imageUrl;
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const uploadedImageUrl = await uploadImage();

      const { data } = await api.put("/auth/profile", {
        name: form.name,
        phone: form.phone,
        profileImage: uploadedImageUrl,
      });

      updateUser(data.user);
      setImageFile(null);

      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return <SignIn title="Log in to see your profile">Manage your details, orders and saved boutiques.</SignIn>;

  return (
    <main>
      <PageHeader title="Your" script="profile" lead="Your details, orders and saved boutiques." />
      <div className="sn-container sn-page stack narrow">
        <section className="panel profile-head">
          <div className="avatar">
            {preview ? <img src={preview} alt="" /> : <User size={48} strokeWidth={1.25} aria-hidden="true" />}
          </div>
          <div>
            <h2>{user.name}</h2>
            <p className="muted">{user.email} · {isOwnerRole(user) ? "Boutique owner" : "Customer"}</p>
          </div>
        </section>

        <div className="quick">
          <Link className="panel" to="/orders"><PackageCheck size={24} aria-hidden="true" /><strong>{orderCount}</strong> Orders</Link>
          <Link className="panel" to="/wishlist"><Heart size={24} aria-hidden="true" /><strong>{wishlistCount}</strong> Saved boutiques</Link>
        </div>

        <form className="panel stack" onSubmit={handleSubmit}>
          <h2 className="section-title">Edit profile</h2>
          <label className="sn-btn sn-btn--outline file-btn">
            <Camera size={16} aria-hidden="true" /> {imageFile ? "Photo selected" : "Change photo"}
            <input type="file" accept="image/*" className="sr-only" onChange={handleImageChange} />
          </label>
          <Field label="Full name" autoComplete="name" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} required />
          <Field label="Phone number" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))} required />
          <Field label="Email address" value={user.email} readOnly hint="Email cannot be changed from this page." />
          <Alert type="success">{message}</Alert>
          <Alert>{error}</Alert>
          <SubmitButton busy={saving} busyLabel="Saving">Save changes</SubmitButton>
        </form>
      </div>
    </main>
  );
}
