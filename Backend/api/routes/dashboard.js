const express = require("express");
const router = express.Router();
const pool = require("../database/sql"); // this is already promise-based now

// Dashboard statistics
router.get("/stats", async (req, res) => {
  try {
    const [totalRooms] = await pool.query("SELECT COUNT(*) as total FROM rooms");
    const [availableRooms] = await pool.query("SELECT COUNT(*) as available FROM rooms WHERE available = 1");
    const [occupiedRooms] = await pool.query("SELECT COUNT(*) as occupied FROM rooms WHERE available = 0");
    const [totalBookings] = await pool.query("SELECT COUNT(*) as total FROM bookings");
    const [totalEmployees] = await pool.query("SELECT COUNT(*) as total FROM employees");

    const [bookingStatus] = await pool.query(`
      SELECT status, COUNT(*) as count
      FROM bookings
      GROUP BY status
    `);

    const [bookingTrends] = await pool.query(`
      SELECT 
        DATE_FORMAT(created_at, '%b') as month,
        COUNT(*) as bookings
      FROM bookings
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY DATE_FORMAT(created_at, '%Y-%m')
    `);

    const [recentBookings] = await pool.query(`
      SELECT b.*, r.name as room_name, r.room_number
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      ORDER BY b.created_at DESC
      LIMIT 5
    `);

    const [revenueStats] = await pool.query(`
      SELECT 
        SUM(total_price) as total_revenue,
        AVG(total_price) as avg_booking_value,
        COUNT(*) as total_bookings
      FROM bookings
      WHERE status IN ('confirmed', 'checked_in', 'checked_out')
    `);

    res.json({
      totalRooms: totalRooms[0].total,
      availableRooms: availableRooms[0].available,
      occupiedRooms: occupiedRooms[0].occupied,
      totalBookings: totalBookings[0].total,
      totalEmployees: totalEmployees[0].total,
      bookingStatus,
      bookingTrends,
      recentBookings,
      revenueStats: revenueStats[0],
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({ error: "Failed to fetch dashboard statistics" });
  }
});

// Room occupancy chart
router.get("/room-occupancy", async (req, res) => {
  try {
    const [occupancyData] = await pool.query(`
      SELECT 
        rt.type_name,
        COUNT(r.id) as total_rooms,
        SUM(CASE WHEN r.available = 1 THEN 1 ELSE 0 END) as available_rooms,
        SUM(CASE WHEN r.available = 0 THEN 1 ELSE 0 END) as occupied_rooms
      FROM rooms r
      JOIN room_types rt ON r.room_type_id = rt.id
      GROUP BY rt.id, rt.type_name
    `);

    res.json(occupancyData);
  } catch (error) {
    console.error("Error fetching room occupancy data:", error);
    res.status(500).json({ error: "Failed to fetch room occupancy data" });
  }
});

module.exports = router;
