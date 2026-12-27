import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Field from "../components/ui/Field";
import { Alert, PageHeader, SignIn, Skeletons, State, SubmitButton } from "../components/ui/Feedback";
import { isOwnerRole, money, ORDER_STAGES } from "../utils/catalog";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const bookingStatuses = [...ORDER_STAGES, "Cancelled"];

export default function BoutiqueDashboard() {
  const { user } = useAuth();

  const [boutique, setBoutique] = useState({
    name: "",
    city: "",
    address: "",
    description: "",
    phone: "",
    image: "",
    isAvailableForUrgentOrders: true,
  });

  const [service, setService] = useState({
    boutique: "",
    name: "",
    category: "",
    price: "",
    urgentPrice: "",
    deliveryDays: 3,
    description: "",
  });

  const [myBoutiques, setMyBoutiques] = useState([]);
  const [selectedBoutiqueId, setSelectedBoutiqueId] = useState("");
  const [bookings, setBookings] = useState([]);

  const [boutiqueImageFile, setBoutiqueImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [loadingBoutiques, setLoadingBoutiques] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [creatingBoutique, setCreatingBoutique] = useState(false);
  const [creatingService, setCreatingService] = useState(false);
  const [updatingBookingId, setUpdatingBookingId] = useState("");

  const isBoutiqueOwner =
    user?.role === "boutiqueOwner" || user?.role === "boutique";

  const loadMyBoutiques = async () => {
    try {
      setLoadingBoutiques(true);

      const { data } = await api.get("/boutiques/owner/my-boutiques");
      setMyBoutiques(data);

      if (data.length > 0) {
        setSelectedBoutiqueId((currentSelected) => {
          return currentSelected || data[0]._id;
        });

        setService((previous) => ({
          ...previous,
          boutique: previous.boutique || data[0]._id,
        }));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load your boutiques. Please refresh the page.",
      );
    } finally {
      setLoadingBoutiques(false);
    }
  };

  const loadBookings = async (boutiqueId) => {
    if (!boutiqueId) {
      setBookings([]);
      return;
    }

    try {
      setLoadingBookings(true);

      const { data } = await api.get(`/bookings/boutique/${boutiqueId}`);
      setBookings(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load customer bookings.",
      );
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    if (isBoutiqueOwner) {
      loadMyBoutiques();
    }
  }, []);

  useEffect(() => {
    if (selectedBoutiqueId) {
      setService((previous) => ({
        ...previous,
        boutique: selectedBoutiqueId,
      }));

      loadBookings(selectedBoutiqueId);
    }
  }, [selectedBoutiqueId]);

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleBoutiqueChange = (event) => {
    const { name, value, type, checked } = event.target;

    setBoutique((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleServiceChange = (event) => {
    const { name, value } = event.target;

    setService((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleBoutiqueImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      return;
    }

    setError("");

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setBoutiqueImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeBoutiqueImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setBoutiqueImageFile(null);
    setImagePreview("");
  };

  const uploadBoutiqueImage = async () => {
    if (!boutiqueImageFile) return "";

    const formData = new FormData();
    formData.append("image", boutiqueImageFile);

    const { data } = await api.post("/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return data.imageUrl;
  };

  const saveBoutique = async (event) => {
    event.preventDefault();

    setMessage("");
    setError("");
    setCreatingBoutique(true);

    try {
      let uploadedImageUrl = boutique.image || "";

      if (boutiqueImageFile) {
        setUploadingImage(true);
        uploadedImageUrl = await uploadBoutiqueImage();
        setUploadingImage(false);
      }

      const { data } = await api.post("/boutiques", {
        ...boutique,
        image: uploadedImageUrl,
      });

      const createdBoutique = data.boutique;

      setMyBoutiques((previous) => [createdBoutique, ...previous]);
      setSelectedBoutiqueId(createdBoutique._id);

      setService((previous) => ({
        ...previous,
        boutique: createdBoutique._id,
      }));

      setMessage(
        `"${createdBoutique.name}" was created successfully. You can now add services and manage bookings.`,
      );

      setBoutique({
        name: "",
        city: "",
        address: "",
        description: "",
        phone: "",
        image: "",
        isAvailableForUrgentOrders: true,
      });

      removeBoutiqueImage();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not create boutique. Please try again.",
      );
    } finally {
      setCreatingBoutique(false);
      setUploadingImage(false);
    }
  };

  const saveService = async (event) => {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!service.boutique) {
      setError("Create or select a boutique before adding a service.");
      return;
    }

    setCreatingService(true);

    try {
      const { data } = await api.post("/services", {
        ...service,
        boutique: selectedBoutiqueId,
        price: Number(service.price),
        urgentPrice: Number(service.urgentPrice || 0),
        deliveryDays: Number(service.deliveryDays),
      });

      setMessage(
        `"${data.service?.name || service.name}" was added successfully.`,
      );

      setService((previous) => ({
        ...previous,
        boutique: selectedBoutiqueId,
        name: "",
        category: "",
        price: "",
        urgentPrice: "",
        deliveryDays: 3,
        description: "",
      }));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not add service. Please try again.",
      );
    } finally {
      setCreatingService(false);
    }
  };

  const updateBookingStatus = async (bookingId, status) => {
    try {
      setUpdatingBookingId(bookingId);
      setError("");
      setMessage("");

      const { data } = await api.put(`/bookings/${bookingId}/status`, {
        status,
      });

      setBookings((previous) =>
        previous.map((booking) =>
          booking._id === bookingId
            ? { ...booking, status: data.booking.status }
            : booking,
        ),
      );

      setMessage(`Order status updated to "${status}".`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update order status. Please try again.",
      );
    } finally {
      setUpdatingBookingId("");
    }
  };

  if (!user) return <SignIn title="Log in to manage your boutique">The dashboard is for boutique owners.</SignIn>;

  if (!isBoutiqueOwner) {
    return (
      <main className="sn-page sn-container">
        <State title="This dashboard is for boutique owners">Register with the Boutique Owner role to list your business and manage orders.</State>
      </main>
    );
  }

  const selectedBoutique = myBoutiques.find((item) => item._id === selectedBoutiqueId);
  const totalRevenue = bookings.filter((b) => b.paymentStatus === "paid").reduce((sum, b) => sum + (b.amount || 0), 0);
  const completedOrders = bookings.filter((b) => b.status === "Delivered").length;
  const pendingOrders = bookings.filter((b) => b.status !== "Delivered" && b.status !== "Cancelled").length;

  const stats = [
    ["Revenue (paid)", money(totalRevenue)],
    ["Total orders", bookings.length],
    ["Active orders", pendingOrders],
    ["Completed", completedOrders],
  ];
  const chartData = [
    { name: "All orders", value: bookings.length },
    { name: "Active", value: pendingOrders },
    { name: "Completed", value: completedOrders },
  ];
  const pieData = [
    { name: "Active", value: pendingOrders, color: "#c04568" },
    { name: "Completed", value: completedOrders, color: "#246b45" },
  ];

  return (
    <main>
      <PageHeader title="Your" script="dashboard" lead="Manage your boutique, services and incoming orders." />
      <div className="sn-container sn-page stack">
        <Alert type="success">{message}</Alert>
        <Alert>{error}</Alert>

        <div className="panel picker">
          <label htmlFor="boutique-picker">Boutique ({myBoutiques.length})</label>
          <select
            id="boutique-picker"
            value={selectedBoutiqueId}
            onChange={(event) => setSelectedBoutiqueId(event.target.value)}
            disabled={loadingBoutiques || myBoutiques.length === 0}
          >
            {myBoutiques.length === 0 ? (
              <option value="">{loadingBoutiques ? "Loading..." : "Create your first boutique below"}</option>
            ) : (
              myBoutiques.map((item) => <option value={item._id} key={item._id}>{item.name} ({item.city})</option>)
            )}
          </select>
        </div>

        <dl className="stats">
          {stats.map(([label, value]) => (
            <div className="panel" key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>

        {bookings.length > 0 && (
          <div className="charts">
            <figure className="panel">
              <figcaption>Orders overview</figcaption>
              <p className="sr-only">{chartData.map((d) => `${d.name}: ${d.value}`).join(", ")}</p>
              <div aria-hidden="true">
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={chartData} accessibilityLayer={false}>
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} width={32} />
                    <Tooltip />
                    <Bar dataKey="value" name="Orders" fill="#c04568" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </figure>
            <figure className="panel">
              <figcaption>Order status</figcaption>
              <div aria-hidden="true">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart accessibilityLayer={false}>
                    <Pie data={pieData} dataKey="value" innerRadius={50} outerRadius={85} rootTabIndex={-1}>
                      {pieData.map((d) => <Cell key={d.name} fill={d.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="legend">
                {pieData.map((d) => <li key={d.name}><span style={{ background: d.color }} />{d.name}: {d.value}</li>)}
              </ul>
            </figure>
          </div>
        )}

        <section aria-labelledby="bookings-h" className="stack">
          <h2 id="bookings-h" className="section-title">Incoming bookings</h2>
          {!selectedBoutiqueId ? (
            loadingBoutiques ? <Skeletons count={2} className="sk-block" /> : <State title="Create a boutique first">Customer bookings appear here once your boutique exists.</State>
          ) : loadingBookings ? (
            <Skeletons count={2} className="sk-block" label="Loading bookings" />
          ) : bookings.length === 0 ? (
            <State title="No bookings yet">Customers appear here after they book one of your services.</State>
          ) : (
            bookings.map((booking) => (
              <article className="panel order" key={booking._id}>
                <header className="order__head">
                  <div>
                    <small>Booking #{booking._id.slice(-6).toUpperCase()}</small>
                    <h3>{booking.service?.name || "Tailoring Service"}</h3>
                    <p>{booking.customer?.name} · <a href={`tel:${booking.customer?.phone}`}>{booking.customer?.phone}</a> · {booking.customer?.email}</p>
                  </div>
                  <span className={`badge ${booking.status === "Cancelled" ? "badge--danger" : booking.status === "Delivered" ? "badge--success" : ""}`}>{booking.status}</span>
                </header>

                <dl className="meta">
                  <div><dt>Date</dt><dd>{booking.bookingDate}</dd></div>
                  <div><dt>Time</dt><dd>{booking.timeSlot}</dd></div>
                  <div><dt>Amount</dt><dd>{money(booking.amount)}</dd></div>
                  <div><dt>Payment</dt><dd className={booking.paymentStatus === "paid" ? "is-paid" : "is-pending"}>{booking.paymentStatus === "paid" ? "Paid" : "Pending"}</dd></div>
                </dl>

                {booking.measurements && (
                  <dl className="meta meta--measure">
                    {["bust", "waist", "hip", "shoulder", "length"].map((key) => (
                      <div key={key}><dt>{key}</dt><dd>{booking.measurements[key] || "-"}</dd></div>
                    ))}
                  </dl>
                )}
                {booking.notes && <p className="muted"><strong>Customer notes:</strong> {booking.notes}</p>}
                {booking.designImage && (
                  <p><a className="text-link" href={booking.designImage} target="_blank" rel="noreferrer">View customer design image</a></p>
                )}

                <div className="actions actions--split">
                  <label className="status-select">
                    Update status
                    <select
                      value={booking.status}
                      disabled={updatingBookingId === booking._id}
                      onChange={(event) => updateBookingStatus(booking._id, event.target.value)}
                    >
                      {bookingStatuses.map((status) => <option value={status} key={status}>{status}</option>)}
                    </select>
                  </label>
                  <Link className="sn-btn sn-btn--outline" to={`/chat/${booking._id}`}>Chat with customer</Link>
                </div>
              </article>
            ))
          )}
        </section>

        <div className="forms">
          <details className="panel" open={!!selectedBoutiqueId}>
            <summary>Add a service</summary>
            <form onSubmit={saveService} className="stack">
              <p className="muted">{selectedBoutique ? `To ${selectedBoutique.name} (${selectedBoutique.city})` : "Create or select a boutique first."}</p>
              <Field label="Service name" name="name" value={service.name} onChange={handleServiceChange} placeholder="Example: Bridal Blouse Stitching" required />
              <Field label="Category" name="category" value={service.category} onChange={handleServiceChange} placeholder="Blouse, Lehenga, Alteration" required />
              <div className="form-grid">
                <Field label="Standard price (₹)" type="number" min="0" name="price" value={service.price} onChange={handleServiceChange} required />
                <Field label="Urgent price (₹)" optional type="number" min="0" name="urgentPrice" value={service.urgentPrice} onChange={handleServiceChange} />
              </div>
              <Field label="Delivery days" type="number" min="1" name="deliveryDays" value={service.deliveryDays} onChange={handleServiceChange} required />
              <Field label="Description" optional as="textarea" rows="3" name="description" value={service.description} onChange={handleServiceChange} />
              <SubmitButton busy={creatingService} busyLabel="Adding service" disabled={!selectedBoutiqueId}>Add service</SubmitButton>
            </form>
          </details>

          <details className="panel" open={!loadingBoutiques && myBoutiques.length === 0 ? true : undefined}>
            <summary>Create a boutique</summary>
            <form onSubmit={saveBoutique} className="stack">
              <Field label="Boutique name" name="name" value={boutique.name} onChange={handleBoutiqueChange} required />
              <div className="form-grid">
                <Field label="City" name="city" value={boutique.city} onChange={handleBoutiqueChange} required />
                <Field label="Phone number" type="tel" name="phone" value={boutique.phone} onChange={handleBoutiqueChange} required />
              </div>
              <Field label="Full address" as="textarea" rows="2" name="address" value={boutique.address} onChange={handleBoutiqueChange} required />
              <Field label="Description" as="textarea" rows="3" name="description" value={boutique.description} onChange={handleBoutiqueChange} required />
              <Field label="Boutique photo" optional type="file" accept="image/*" onChange={handleBoutiqueImageChange} hint="Image up to 5 MB" />
              {imagePreview && (
                <div className="preview">
                  <img src={imagePreview} alt="Boutique preview" />
                  <button type="button" className="sn-btn sn-btn--outline" onClick={removeBoutiqueImage}>Remove</button>
                </div>
              )}
              <label className="check">
                <input type="checkbox" name="isAvailableForUrgentOrders" checked={boutique.isAvailableForUrgentOrders} onChange={handleBoutiqueChange} />
                <span><strong>Accept urgent stitching orders</strong></span>
              </label>
              <SubmitButton busy={creatingBoutique || uploadingImage} busyLabel={uploadingImage ? "Uploading image" : "Saving boutique"}>Save boutique</SubmitButton>
            </form>
          </details>
        </div>
      </div>
    </main>
  );
}
