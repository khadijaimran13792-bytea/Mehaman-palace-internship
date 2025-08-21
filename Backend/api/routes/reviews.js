const express = require('express');
const pool = require('../database/sql'); // ✅ mysql2/promise pool
const router = express.Router();

// ✅ Get all reviews
router.get('/', async (req, res) => {
  try {
    const [results] = await pool.query('SELECT * FROM reviews');
    res.json(results);
  } catch (err) {
    console.error('❌ Error fetching reviews:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

// ✅ Get reviews for a specific room
router.get('/room/:roomId', async (req, res) => {
  const { roomId } = req.params;
  try {
    const [results] = await pool.query(
      `SELECT r.*, u.name AS user_name
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.room_id = ?`,
      [roomId]
    );
    res.json(results);
  } catch (err) {
    console.error('❌ Error fetching reviews by room:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

// ✅ Add a new review (with booking_id)
router.post('/', async (req, res) => {
  const { user_id, room_id, booking_id, rating, comment } = req.body;

  if (!user_id || !room_id || !booking_id || !rating) {
    return res
      .status(400)
      .json({ error: 'user_id, room_id, booking_id and rating are required' });
  }

  try {
    // Check if review already exists for this booking
    const [existing] = await pool.query(
      'SELECT id FROM reviews WHERE booking_id = ? AND user_id = ?',
      [booking_id, user_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: 'You have already reviewed this booking' });
    }

    const [result] = await pool.query(
      'INSERT INTO reviews (user_id, room_id, booking_id, rating, comment) VALUES (?, ?, ?, ?, ?)',
      [user_id, room_id, booking_id, rating, comment]
    );

    res.json({
      message: '✅ Review added successfully',
      reviewId: result.insertId,
    });
  } catch (err) {
    console.error('❌ Error inserting review:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
