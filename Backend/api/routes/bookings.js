const express = require('express');
const router = express.Router();
const pool = require('../database/sql');
const { sendBookingConfirmationEmail } = require('../utils/emailService');

// Get all bookings
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT b.*, r.name as room_name, r.room_number, rt.type_name as room_type
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      JOIN room_types rt ON r.room_type_id = rt.id
      ORDER BY b.created_at DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Get booking by ID
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT b.*, r.name as room_name, r.room_number, rt.type_name as room_type
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      JOIN room_types rt ON r.room_type_id = rt.id
      WHERE b.id = ?
    `, [req.params.id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
});

// Create new booking
router.post('/', async (req, res) => {
  try {
    const {
      customer_name,
      customer_email,
      customer_contact,
      room_id,
      room_type,
      check_in,
      check_out
    } = req.body;

    // Calculate total price based on room price and duration
    const [roomRows] = await pool.query('SELECT price FROM rooms WHERE id = ?', [room_id]);
    if (roomRows.length === 0) {
      return res.status(400).json({ error: 'Room not found' });
    }

    const roomPrice = roomRows[0].price;
    const checkInDate = new Date(check_in);
    const checkOutDate = new Date(check_out);
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    const total_price = roomPrice * nights;

    const [result] = await pool.query(`
      INSERT INTO bookings (customer_name, customer_email, customer_contact, room_id,room_type, check_in, check_out, total_price)
      VALUES (?, ?, ?, ?, ?, ?, ?,?)
    `, [customer_name, customer_email, customer_contact, room_id,room_type, check_in, check_out, total_price]);

    const [newBooking] = await pool.query(`
      SELECT b.*, r.name as room_name, r.room_number, rt.type_name as room_type
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      JOIN room_types rt ON r.room_type_id = rt.id
      WHERE b.id = ?
    `, [result.insertId]);

    res.status(201).json(newBooking[0]);
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// Update booking
// Update booking (partial update allowed)
// Update booking (partial updates allowed)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!updates || Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "No data provided for update" });
    }

    // Check current booking status before update
    const [currentBooking] = await pool.query(`
      SELECT b.*, r.name as room_name, r.room_number, rt.type_name as room_type
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      JOIN room_types rt ON r.room_type_id = rt.id
      WHERE b.id = ?
    `, [id]);

    if (currentBooking.length === 0) {
      return res.status(404).json({ error: "Booking not found" });
    }

    const currentStatus = currentBooking[0].status;
    const newStatus = updates.status;

    // Build dynamic SET clause
    const fields = Object.keys(updates).map(field => `${field} = ?`).join(", ");
    const values = Object.values(updates);

    const [result] = await pool.query(
      `UPDATE bookings SET ${fields} WHERE id = ?`,
      [...values, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Booking not found" });
    }

    const [updatedBooking] = await pool.query(`
      SELECT b.*, r.name as room_name, r.room_number, rt.type_name as room_type
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      JOIN room_types rt ON r.room_type_id = rt.id
      WHERE b.id = ?
    `, [id]);

    const bookingDetails = updatedBooking[0];

    // Send email if status changed from pending to confirmed
    if (currentStatus === 'pending' && newStatus === 'confirmed') {
      console.log('📧 Sending booking confirmation email...');
      
      // Send email asynchronously to avoid blocking the response
      sendBookingConfirmationEmail(bookingDetails)
        .then(emailResult => {
          if (emailResult.success) {
            console.log('✅ Booking confirmation email sent successfully');
          } else {
            console.error('❌ Failed to send booking confirmation email:', emailResult.error);
          }
        })
        .catch(emailError => {
          console.error('❌ Error sending booking confirmation email:', emailError);
        });
    }

    res.json(bookingDetails);
  } catch (error) {
    console.error("❌ Error updating booking:", error);
    res.status(500).json({ error: "Failed to update booking" });
  }
});
// Delete booking
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM bookings WHERE id = ?', [req.params.id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    console.error('Error deleting booking:', error);
    res.status(500).json({ error: 'Failed to delete booking' });
  }
});

// Get booking statistics for dashboard
router.get('/stats/dashboard', async (req, res) => {
  try {
    const [totalBookings] = await pool.query('SELECT COUNT(*) as total FROM bookings');
    const [confirmedBookings] = await pool.query('SELECT COUNT(*) as confirmed FROM bookings WHERE status = "confirmed"');
    const [pendingBookings] = await pool.query('SELECT COUNT(*) as pending FROM bookings WHERE status = "pending"');
    const [cancelledBookings] = await pool.query('SELECT COUNT(*) as cancelled FROM bookings WHERE status = "cancelled"');

    res.json({
      totalBookings: totalBookings[0].total,
      confirmedBookings: confirmedBookings[0].confirmed,
      pendingBookings: pendingBookings[0].pending,
      cancelledBookings: cancelledBookings[0].cancelled
    });
  } catch (error) {
    console.error('Error fetching booking stats:', error);
    res.status(500).json({ error: 'Failed to fetch booking statistics' });
  }
});

module.exports = router;
