// src/pages/admin/AdminBookings.jsx
import React, { useState, useEffect } from "react";
import ApiService from "../../services/api"; // ✅ Your API service wrapper
import "./AdminBookings.css";

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch bookings from backend
  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const data = await ApiService.getBookings(); // ✅ Using API service method
      setBookings(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      setError("Failed to fetch bookings");
      console.error("❌ Error fetching bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  // Filter bookings by search term
  const filteredBookings = bookings.filter(
    (b) =>
      b.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      b.room_name?.toLowerCase().includes(search.toLowerCase()) ||
      b.status?.toLowerCase().includes(search.toLowerCase())
  );

  // Handle status update
  const updateStatus = async (id, newStatus) => {
    try {
      const updatedBooking = await ApiService.updateBooking(id, { status: newStatus });

      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: updatedBooking.status } : b))
      );
    } catch (err) {
      console.error("❌ Error updating booking status:", err);
      alert("Failed to update booking status");
    }
  };

  // Handle delete booking
  const deleteBooking = async (id) => {
    if (window.confirm("Are you sure you want to delete this booking?")) {
      try {
        await ApiService.deleteBooking(id);
        setBookings((prev) => prev.filter((b) => b.id !== id));
      } catch (err) {
        console.error("❌ Error deleting booking:", err);
        alert("Failed to delete booking");
      }
    }
  };

  if (loading) {
    return <div className="loading-container"><p>Loading bookings...</p></div>;
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Error Loading Bookings</h2>
        <p>{error}</p>
        <button onClick={fetchBookings} className="retry-btn">Retry</button>
      </div>
    );
  }

  return (
    <div className="bookings-page">
      <h1>Bookings Management</h1>

      {/* Search Bar */}
      <input
        type="text"
        placeholder="Search by name, room name, or status..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="search-bar"
      />

      {/* Table */}
      <table className="bookings-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Customer</th>
            <th>Email</th>
            <th>Room</th>
            <th>Check In</th>
            <th>Check Out</th>
            <th>Status</th>
            <th>Total Price</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredBookings.map((b) => (
            <tr key={b.id}>
              <td>{b.id}</td>
              <td>{b.customer_name}</td>
              <td>{b.customer_email}</td>
              <td>
                {b.room_name} (#{b.room_number || b.room_id})
              </td>
              <td>{new Date(b.check_in).toLocaleDateString()}</td>
              <td>{new Date(b.check_out).toLocaleDateString()}</td>
              <td>
                <select
                  value={b.status}
                  onChange={(e) => updateStatus(b.id, e.target.value)}
                  className="status-select"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="checked_in">Checked In</option>
                  <option value="checked_out">Checked Out</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </td>
              <td>PKR. {b.total_price}</td>
              <td>{new Date(b.created_at).toLocaleString()}</td>
              <td>
                <button
                  className="delete-btn"
                  onClick={() => deleteBooking(b.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {filteredBookings.length === 0 && (
            <tr>
              <td colSpan="10" style={{ textAlign: "center" }}>
                No bookings found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AdminBookings;
