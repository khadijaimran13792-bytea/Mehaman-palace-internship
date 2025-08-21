// src/pages/admin/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import ApiService from "../../services/api"; // ✅ backend service
import "./AdminDashboard.css";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [roomStatus, setRoomStatus] = useState([]);
  const [bookingTrends, setBookingTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const COLORS = ["#4CAF50", "#F44336"]; // Green = available, Red = occupied

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // ✅ Using actual backend endpoints
      const dashboardRes = await ApiService.request("/dashboard/stats"); 
      const occupancyRes = await ApiService.request("/dashboard/room-occupancy"); 

      // Stats (summary cards)
      setStats({
        totalRooms: dashboardRes.totalRooms || 0,
        availableRooms: dashboardRes.availableRooms || 0,
        occupiedRooms: dashboardRes.occupiedRooms || 0,
        totalBookings: dashboardRes.totalBookings || 0,
        totalEmployees: dashboardRes.totalEmployees || 0,
        totalRevenue: dashboardRes.revenueStats?.total_revenue || 0
      });

      // Pie chart data (availability)
      const available = dashboardRes.availableRooms || 0;
      const occupied = dashboardRes.occupiedRooms || 0;
      setRoomStatus([
        { name: "Available", value: available },
        { name: "Occupied", value: occupied },
      ]);

      // Line chart data (trends per month)
      setBookingTrends(dashboardRes.bookingTrends || []);

      setError(null);
    } catch (err) {
      console.error("❌ Error fetching dashboard data:", err);
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading-container"><p>Loading dashboard...</p></div>;
  if (error) return <div className="error-container"><p>{error}</p></div>;

  return (
    <div className="admin-dashboard">
      {/* Top Cards */}
      <div className="cards-container">
        <div className="card total-rooms">
          <h3>Total Rooms</h3>
          <p>{stats.totalRooms}</p>
        </div>
        <div className="card available-rooms">
          <h3>Available Rooms</h3>
          <p>{stats.availableRooms}</p>
        </div>
        <div className="card occupied-rooms">
          <h3>Occupied Rooms</h3>
          <p>{stats.occupiedRooms}</p>
        </div>
        <div className="card total-bookings">
          <h3>Total Bookings</h3>
          <p>{stats.totalBookings}</p>
        </div>
        <div className="card total-employees">
          <h3>Total Employees</h3>
          <p>{stats.totalEmployees}</p>
        </div>
        <div className="card total-revenue">
          <h3>Total Revenue</h3>
          <p>PKR.{stats.totalRevenue.toLocaleString()}</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-container">
        {/* Pie Chart */}
        <div className="chart-box">
          <h3>Room Availability</h3>
          <PieChart width={300} height={300}>
            <Pie
              data={roomStatus}
              cx="50%"
              cy="50%"
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
              label
            >
              {roomStatus.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </div>

        {/* Line Chart */}
        <div className="chart-box">
          <h3>Bookings Per Month</h3>
          <LineChart width={500} height={300} data={bookingTrends}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="bookings" stroke="#2196F3" />
          </LineChart>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
