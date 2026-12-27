import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import { CreditCard, Download, MessageCircle, PackageCheck, Star } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import StageTracker from "../components/ui/StageTracker";
import { Alert, PageHeader, SignIn, Skeletons, State } from "../components/ui/Feedback";
import { money } from "../utils/catalog";

export default function Orders() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const placed = useLocation().state?.placed;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingOrderId, setPayingOrderId] = useState("");
  const [error, setError] = useState("");
  const message = placed ? "Booking placed. You can pay for it below." : "";

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/bookings/my");
      setOrders(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load your orders. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadOrders();
  }, [user]);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const downloadInvoice = (order) => {
    const doc = new jsPDF();

    const amount = order.amount || order.service?.price || 0;
    const orderId = order._id.slice(-8).toUpperCase();

    doc.setFontSize(22);
    doc.setTextColor(192, 69, 104);
    doc.text("StitchNow", 20, 20);

    doc.setFontSize(12);
    doc.setTextColor(100, 116, 139);
    doc.text("Smart Tailoring Booking Platform", 20, 28);

    doc.setDrawColor(192, 69, 104);
    doc.line(20, 35, 190, 35);

    doc.setFontSize(18);
    doc.setTextColor(17, 24, 39);
    doc.text("Invoice", 20, 50);

    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105);
    doc.text(`Invoice ID: INV-${orderId}`, 20, 62);
    doc.text(`Order ID: ${orderId}`, 20, 70);
    doc.text(`Invoice Date: ${new Date().toLocaleDateString()}`, 20, 78);

    doc.setFontSize(14);
    doc.setTextColor(17, 24, 39);
    doc.text("Boutique Details", 20, 95);

    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105);
    doc.text(`Name: ${order.boutique?.name || "N/A"}`, 20, 105);
    doc.text(`City: ${order.boutique?.city || "N/A"}`, 20, 113);

    doc.setFontSize(14);
    doc.setTextColor(17, 24, 39);
    doc.text("Service Details", 20, 132);

    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105);
    doc.text(`Service: ${order.service?.name || "Tailoring Service"}`, 20, 142);
    doc.text(`Booking Date: ${order.bookingDate || "Not selected"}`, 20, 150);
    doc.text(`Time Slot: ${order.timeSlot || "Not selected"}`, 20, 158);
    doc.text(`Status: ${order.status}`, 20, 166);
    doc.text(`Payment Status: ${order.paymentStatus || "pending"}`, 20, 174);

    doc.setDrawColor(226, 232, 240);
    doc.line(20, 188, 190, 188);

    doc.setFontSize(14);
    doc.setTextColor(17, 24, 39);
    doc.text("Payment Summary", 20, 202);

    doc.setFontSize(12);
    doc.setTextColor(71, 85, 105);
    doc.text("Service Amount", 20, 215);
    doc.text(`Rs. ${amount}`, 160, 215);

    doc.text("Platform Fee", 20, 225);
    doc.text("Rs. 0", 160, 225);

    doc.setDrawColor(226, 232, 240);
    doc.line(20, 235, 190, 235);

    doc.setFontSize(15);
    doc.setTextColor(17, 24, 39);
    doc.text("Total Amount", 20, 248);
    doc.text(`Rs. ${amount}`, 160, 248);

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(
      "Thank you for using StitchNow. This is a computer-generated invoice.",
      20,
      275,
    );

    doc.save(`StitchNow-Invoice-${orderId}.pdf`);
  };

  const handlePayment = async (order) => {
    try {
      setError("");
      setPayingOrderId(order._id);

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        setError("Razorpay SDK failed to load. Please check your internet.");
        return;
      }

      const { data } = await api.post("/payments/create-order", {
        bookingId: order._id,
      });

      const options = {
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        name: "StitchNow",
        description: order.service?.name || "Tailoring Service",
        order_id: data.orderId,

        handler: async function (response) {
          try {
            await api.post("/payments/verify", {
              bookingId: order._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            navigate("/payment-success");
          } catch (err) {
            setError(
              err.response?.data?.message ||
                "Payment completed but verification failed.",
            );
          }
        },

        prefill: {
          name: "StitchNow Customer",
        },

        theme: {
          color: "#c04568",
        },
      };

      const paymentObject = new window.Razorpay(options);

      paymentObject.on("payment.failed", function () {
        setError("Payment failed or was cancelled. Please try again.");
      });

      paymentObject.open();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not start payment. Please try again.",
      );
    } finally {
      setPayingOrderId("");
    }
  };

  if (!user) return <SignIn title="Log in to see your orders">Your bookings and their progress appear here.</SignIn>;

  return (
    <main>
      <PageHeader title="Your" script="orders" lead="Follow each order from booking to delivery." />
      <div className="sn-container sn-page stack narrow">
        <Alert type="success">{message}</Alert>
        <Alert>{error}</Alert>

        {loading ? (
          <Skeletons count={3} className="sk-block" label="Loading your orders" />
        ) : orders.length === 0 ? (
          error ? (
            <button type="button" className="sn-btn" onClick={loadOrders}>Try again</button>
          ) : (
            <State icon={PackageCheck} title="No orders yet" action={<Link className="sn-btn" to="/boutiques">Find a boutique</Link>}>
              Choose a boutique and a service to place your first booking.
            </State>
          )
        ) : (
          orders.map((order) => {
            const isCancelled = order.status === "Cancelled";
            const isDelivered = order.status === "Delivered";
            const isPaid = order.paymentStatus === "paid";

            return (
              <article className="panel order" key={order._id}>
                <header className="order__head">
                  <div>
                    <small>Order #{order._id.slice(-6).toUpperCase()}</small>
                    <h2>{order.service?.name || "Tailoring Service"}</h2>
                    <p>{order.boutique?.name}, {order.boutique?.city}</p>
                  </div>
                  <span className={`badge ${isCancelled ? "badge--danger" : isDelivered ? "badge--success" : ""}`}>{order.status}</span>
                </header>

                <dl className="meta">
                  <div><dt>Date</dt><dd>{order.bookingDate || "Not selected"}</dd></div>
                  <div><dt>Time</dt><dd>{order.timeSlot || "Not selected"}</dd></div>
                  <div><dt>Amount</dt><dd>{money(order.amount || order.service?.price)}</dd></div>
                  <div><dt>Payment</dt><dd className={isPaid ? "is-paid" : "is-pending"}>{isPaid ? "Paid" : "Pending"}</dd></div>
                </dl>

                {isCancelled ? (
                  <p className="muted">This order was cancelled. Contact the boutique for details.</p>
                ) : (
                  <StageTracker status={order.status} />
                )}

                {order.notes && <p className="muted"><strong>Notes:</strong> {order.notes}</p>}
                {order.designImage && (
                  <p><a className="text-link" href={order.designImage} target="_blank" rel="noreferrer">View your design image</a></p>
                )}

                <div className="actions">
                  {!isPaid && !isCancelled && (
                    <button type="button" className="sn-btn" onClick={() => handlePayment(order)} disabled={payingOrderId === order._id}>
                      <CreditCard size={16} aria-hidden="true" />
                      {payingOrderId === order._id ? "Opening..." : "Pay now"}
                    </button>
                  )}
                  {!isCancelled && (
                    <Link className="sn-btn sn-btn--outline" to={`/chat/${order._id}`}>
                      <MessageCircle size={16} aria-hidden="true" /> Chat with boutique
                    </Link>
                  )}
                  {isPaid && (
                    <button type="button" className="sn-btn sn-btn--outline" onClick={() => downloadInvoice(order)}>
                      <Download size={16} aria-hidden="true" /> Invoice
                    </button>
                  )}
                  {isDelivered && order.boutique?._id && (
                    <Link className="sn-btn sn-btn--outline" to={`/review/${order.boutique._id}`}>
                      <Star size={16} aria-hidden="true" /> Add review
                    </Link>
                  )}
                </div>
                {import.meta.env.DEV && !isPaid && !isCancelled && <small className="muted">Payments run in Razorpay test mode during development.</small>}
              </article>
            );
          })
        )}
      </div>
    </main>
  );
}
