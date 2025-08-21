import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ApiService from "../services/api";
import "./Dashboard.css";

const Dashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ✅ Logged-in user
  const currentUser = JSON.parse(localStorage.getItem("user"));
  const currentUserEmail = currentUser?.email;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch bookings + rooms
        const promises = [ApiService.getBookings(), ApiService.getRooms()];

        // Fetch reviews
        try {
          const reviewsRes = await ApiService.request("/reviews");
          setReviews(Array.isArray(reviewsRes) ? reviewsRes : []);
        } catch (err) {
          console.warn("Reviews endpoint not available:", err);
          setReviews([]);
        }

        // Fetch stats
        try {
          const stats = await ApiService.getDashboardStats();
          setDashboardStats(stats);
        } catch (err) {
          console.warn("Dashboard stats endpoint not available:", err);
          setDashboardStats(null);
        }

        const [bookingsRes, roomsRes] = await Promise.all(promises);
        setBookings(Array.isArray(bookingsRes) ? bookingsRes : []);
        setRooms(Array.isArray(roomsRes) ? roomsRes : []);
      } catch (err) {
        console.error("❌ Error loading dashboard data:", err);
        setError(err.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // ✅ Get room details
  const getRoomDetails = (roomId) => {
    return rooms.find((room) => room.id === roomId || room.room_id === roomId);
  };

  // ✅ Check if current user already reviewed this specific booking
  const hasReview = (booking) => {
    return reviews.some(
      (review) =>
        review.user_id === currentUser?.id &&
        review.booking_id === booking.id // ✅ use booking_id now
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "PKR",
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <div className="error-container">
          <h2>Error Loading Dashboard</h2>
          <p>{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn btn-primary"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // ✅ Only show bookings of logged-in user
  const userBookings = bookings.filter(
    (booking) => booking.customer_email === currentUserEmail
  );

  // Stats
  const totalUserBookings = userBookings.length;
  const confirmedUserBookings = userBookings.filter(
    (b) => b.status === "confirmed"
  ).length;
  const pendingUserBookings = userBookings.filter(
    (b) => b.status === "pending"
  ).length;

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div className="container">
          <h1>Dashboard</h1>
          <p>Manage your bookings and profile</p>
        </div>
      </section>

      {/* Stats */}
      {dashboardStats && (
        <section className="dashboard-stats">
          <div className="container">
            <div className="stats-grid">
              <div className="stat-card">
                <h3>{totalUserBookings}</h3>
                <p>Total Bookings</p>
              </div>
              <div className="stat-card">
                <h3>{confirmedUserBookings}</h3>
                <p>Confirmed</p>
              </div>
              <div className="stat-card">
                <h3>{pendingUserBookings}</h3>
                <p>Pending</p>
              </div>
              <div className="stat-card">
                <h3>{rooms.length}</h3>
                <p>Available Rooms</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* User Bookings */}
      <section className="section">
        <div className="container">
          <div className="dashboard-content">
            <h2>Your Bookings</h2>

            {userBookings.length === 0 ? (
              <div className="no-bookings">
                <p>You have no bookings yet.</p>
                <Link to="/rooms" className="btn btn-primary">
                  Browse Rooms
                </Link>
              </div>
            ) : (
              <div className="bookings-list">
                {userBookings.map((booking) => {
                  const room = getRoomDetails(booking.room_id);

                  return (
                    <div key={booking.id} className="booking-card">
                      <div className="booking-info">
                        <div className="room-image">
                          <img
                            src={room?.images?.[0] || "/default-room.jpg"}
                            alt={room?.name}
                          />
                        </div>
                        <h3>
                          <Link to={`/room/${room?.id}`} className="Linked">
                            {room?.name}
                          </Link>
                          <br />
                          (Room No: {room?.room_number})
                        </h3>
                        <p>
                          <strong>Check-in:</strong>{" "}
                          {formatDate(booking.check_in)}
                        </p>
                        <p>
                          <strong>Check-out:</strong>{" "}
                          {formatDate(booking.check_out)}
                        </p>
                        <p>
                          <strong>Status:</strong>{" "}
                          <span className={`status ${booking.status}`}>
                            {booking.status}
                          </span>
                        </p>
                      </div>

                      <div className="booking-actions">
                        {!hasReview(booking) ? (
                          <Link
                            to={`/review/${booking.id}`}
                            className="btn btn-review"
                          >
                            Write Review
                          </Link>
                        ) : (
                          <p className="reviewed-text">Review Submitted</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;

