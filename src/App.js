import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import "./App.css";

import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Rooms from "./pages/Rooms";
import RoomDetails from "./pages/RoomDetails";
import Booking from "./pages/Booking";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Review from "./pages/Review";
import PaymentPage from "./pages/PaymentPage"; // ✅ import PaymentPage
// Admin pages
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminRooms from "./pages/admin/AdminRooms";
import AdminEmployees from "./pages/admin/AdminEmployees";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminReview from "./pages/admin/adminreview";

import Verify from "./pages/verify"; // ✅ import

// inside <Routes>


// ✅ Import AuthProvider
import { AuthProvider } from "./pages/AuthContext";

function App() {
  const location = useLocation();

  // ✅ Check if current route is under /admin
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    // ✅ Wrap everything in AuthProvider
    <AuthProvider>
      <div className="App">
        {/* ✅ Show Header/Footer only for non-admin routes */}
        {!isAdminRoute && <Header />}

        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/rooms" element={<Rooms />} />
            <Route path="/room/:id" element={<RoomDetails />} />
            <Route path="/booking/:id" element={<Booking />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/review/:bookingId" element={<Review />} />
            <Route path="/verify/:token" element={<Verify />} />
            <Route path="/payment" element={<PaymentPage />} />
            {/* ✅ Admin routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="rooms" element={<AdminRooms />} />
              <Route path="employees" element={<AdminEmployees />} />
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="reviews" element={<AdminReview />} />
              {/* Add more admin routes as needed */}
            </Route>
          </Routes>
        </main>

        {!isAdminRoute && <Footer />}
      </div>
    </AuthProvider>
  );
}

export default App;
