import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock3, ImageUp, Trash2 } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import ImageWithFallback from "../components/ImageWithFallback";
import Field from "../components/ui/Field";
import { Alert, Skeletons, State, SubmitButton } from "../components/ui/Feedback";
import { isStockImage, money } from "../utils/catalog";

const timeSlots = ["10 AM - 12 PM", "12 PM - 2 PM", "2 PM - 4 PM", "4 PM - 6 PM"];

/* Local calendar date; toISOString() would give yesterday in India before 5:30 AM. */
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split("T")[0];

export default function Booking() {
  const { boutiqueId, serviceId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [boutique, setBoutique] = useState(null);
  const [service, setService] = useState(null);
  const [form, setForm] = useState({
    bookingDate: "",
    timeSlot: "",
    notes: "",
    isUrgent: false,
    measurements: { bust: "", waist: "", hip: "", shoulder: "", length: "" },
  });
  const [designImageFile, setDesignImageFile] = useState(null);
  const [designPreview, setDesignPreview] = useState("");
  const [progress, setProgress] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadBookingDetails = async () => {
      try {
        setLoadingDetails(true);
        setError("");
        const [boutiqueResponse, serviceResponse] = await Promise.all([
          api.get(`/boutiques/${boutiqueId}`),
          api.get("/services", { params: { boutique: boutiqueId } }),
        ]);
        const selectedService = serviceResponse.data.find((item) => item._id === serviceId);
        if (!selectedService) {
          setError("The selected service could not be found.");
          return;
        }
        setBoutique(boutiqueResponse.data);
        setService(selectedService);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load booking details. Please try again.");
      } finally {
        setLoadingDetails(false);
      }
    };
    loadBookingDetails();
  }, [boutiqueId, serviceId]);

  useEffect(() => () => {
    if (designPreview) URL.revokeObjectURL(designPreview);
  }, [designPreview]);

  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const setMeasurement = (name) => (e) => setForm((f) => ({ ...f, measurements: { ...f.measurements, [name]: e.target.value } }));

  const handleDesignImage = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Please select a valid image file.");
    if (file.size > 5 * 1024 * 1024) return setError("Image must be smaller than 5 MB.");
    setError("");
    setDesignImageFile(file);
    setDesignPreview(URL.createObjectURL(file));
  };

  const removeDesignImage = () => {
    setDesignImageFile(null);
    setDesignPreview("");
  };

  const uploadDesignImage = async () => {
    const formData = new FormData();
    formData.append("image", designImageFile);
    const { data } = await api.post("/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (e) => e.total && setProgress(Math.round((e.loaded / e.total) * 100)),
    });
    return data.imageUrl;
  };

  const finalAmount = !service ? 0 : form.isUrgent && service.urgentPrice > 0 ? service.urgentPrice : service.price;

  const submitBooking = async (event) => {
    event.preventDefault();
    if (!form.bookingDate || !form.timeSlot) return setError("Please choose both a booking date and time slot.");
    setError("");
    setSubmitting(true);
    try {
      let uploadedImageUrl = "";
      if (designImageFile) {
        setProgress(0);
        uploadedImageUrl = await uploadDesignImage();
        setProgress(null);
      }
      await api.post("/bookings", {
        boutique: boutiqueId,
        service: serviceId,
        bookingDate: form.bookingDate,
        timeSlot: form.timeSlot,
        notes: form.notes,
        designImage: uploadedImageUrl,
        measurements: form.measurements,
        amount: finalAmount,
      });
      navigate("/orders", { state: { placed: true } });
    } catch (err) {
      setError(err.response?.data?.message || "Could not create your booking. Please try again.");
    } finally {
      setSubmitting(false);
      setProgress(null);
    }
  };

  if (loadingDetails) {
    return (
      <main className="sn-page sn-container">
        <Skeletons count={3} className="sk-block" label="Loading booking details" />
      </main>
    );
  }

  if (!service) {
    return (
      <main className="sn-page sn-container">
        <State title="Unable to start this booking" action={<Link className="sn-btn" to="/boutiques">Back to boutiques</Link>}>
          {error}
        </State>
      </main>
    );
  }

  return (
    <main className="sn-container sn-page">
      <Link className="back-link" to={`/boutiques/${boutiqueId}`}>
        <ArrowLeft size={18} aria-hidden="true" /> Back to boutique
      </Link>
      <h1 className="page-title">Book your stitching</h1>

      {!user && (
        <p className="sn-alert sn-alert--info">
          <span><Link to="/login">Log in</Link> before you fill this in, so your booking can be saved.</span>
        </p>
      )}

      <div className="split">
        <form className="stack" onSubmit={submitBooking}>
          <fieldset className="panel form-grid">
            <legend>When</legend>
            <Field label="Booking date" type="date" icon={CalendarDays} min={today()} value={form.bookingDate} onChange={set("bookingDate")} required />
            <Field label="Preferred time slot" as="select" icon={Clock3} value={form.timeSlot} onChange={set("timeSlot")} required>
              <option value="">Select a time slot</option>
              {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
            </Field>
            <label className="check span-2">
              <input type="checkbox" checked={form.isUrgent} disabled={!service.urgentPrice} onChange={set("isUrgent")} />
              <span>
                <strong>Urgent order</strong>
                <small>{service.urgentPrice > 0 ? `Faster service for ${money(service.urgentPrice)}` : "Not available for this service"}</small>
              </span>
            </label>
          </fieldset>

          <fieldset className="panel stack">
            <legend>Your design</legend>
            {designPreview ? (
              <div className="preview">
                <img src={designPreview} alt="Your design reference" />
                <button type="button" className="sn-btn sn-btn--outline" onClick={removeDesignImage} disabled={submitting}>
                  <Trash2 size={16} aria-hidden="true" /> Remove
                </button>
              </div>
            ) : (
              <label className="upload">
                <ImageUp size={28} strokeWidth={1.5} aria-hidden="true" />
                <strong>Upload a reference photo (optional)</strong>
                <small>Image up to 5 MB</small>
                <input type="file" accept="image/*" className="sr-only" onChange={handleDesignImage} />
              </label>
            )}
            {progress !== null && <progress max="100" value={progress} aria-label="Uploading image">{progress}%</progress>}
            <Field label="Design notes" as="textarea" rows="4" optional value={form.notes} onChange={set("notes")} placeholder="Example: deep-neck blouse with elbow sleeves and padded cups" />
          </fieldset>

          <fieldset className="panel measure-grid">
            <legend>Measurements in inches (optional)</legend>
            {Object.keys(form.measurements).map((key) => (
              <Field key={key} label={key.charAt(0).toUpperCase() + key.slice(1)} inputMode="decimal" value={form.measurements[key]} onChange={setMeasurement(key)} />
            ))}
          </fieldset>

          <Alert>{error}</Alert>
          <SubmitButton busy={submitting} busyLabel={progress !== null ? "Uploading image" : "Creating booking"}>
            Confirm booking · {money(finalAmount)}
          </SubmitButton>
        </form>

        <aside className="panel summary" aria-label="Order summary">
          <ImageWithFallback src={isStockImage(boutique.image) ? undefined : boutique.image} alt="" />
          <h2>{service.name}</h2>
          <p>{boutique.name}, {boutique.city}</p>
          <dl>
            <div><dt>Standard price</dt><dd>{money(service.price)}</dd></div>
            {service.urgentPrice > 0 && <div><dt>Urgent price</dt><dd>{money(service.urgentPrice)}</dd></div>}
            <div><dt>Ready in</dt><dd>{service.deliveryDays} day{service.deliveryDays > 1 ? "s" : ""}</dd></div>
            <div className="summary__total"><dt>Total</dt><dd>{money(finalAmount)}</dd></div>
          </dl>
          <small>No payment now. You can pay from My Orders after booking.</small>
        </aside>
      </div>
    </main>
  );
}
