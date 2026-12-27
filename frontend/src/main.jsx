import React, { lazy } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Boutiques from "./pages/Boutiques.jsx";
import BoutiqueDetails from "./pages/BoutiqueDetails.jsx";
import Booking from "./pages/Booking.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/500.css";
import "@fontsource/lato/400.css";
import "@fontsource/lato/700.css";
import "@fontsource/great-vibes/400.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/shell.css";
import "./styles/home.css";
import "./styles/pages.css";
import AddBoutique from "./pages/AddBoutique.jsx";
import AddReview from "./pages/AddReview.jsx";
import Chat from "./pages/Chat.jsx";
import PaymentSuccess from "./pages/PaymentSuccess.jsx";
import Profile from "./pages/Profile.jsx";
import Wishlist from "./pages/Wishlist.jsx";

// Heavy pages (PDF and charts) load on demand.
const Orders = lazy(() => import("./pages/Orders.jsx"));
const BoutiqueDashboard = lazy(() => import("./pages/BoutiqueDashboard.jsx"));

createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="boutiques" element={<Boutiques />} />
          <Route path="boutiques/:id" element={<BoutiqueDetails />} />
          <Route path="book/:boutiqueId/:serviceId" element={<Booking />} />
          <Route path="orders" element={<Orders />} />
          <Route path="dashboard" element={<BoutiqueDashboard />} />
          <Route path="add-boutique" element={<AddBoutique />} />
          <Route path="review/:boutiqueId" element={<AddReview />} />
          <Route path="chat/:bookingId" element={<Chat />} />
          <Route path="payment-success" element={<PaymentSuccess />} />
          <Route path="profile" element={<Profile />} />
          <Route path="wishlist" element={<Wishlist />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </AuthProvider>,
);
