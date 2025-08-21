const express = require('express');
const router = express.Router();
const pool = require('../database/sql');

// Get all rooms with type details
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT r.*, rt.type_name, rt.description as type_description
      FROM rooms r
      JOIN room_types rt ON r.room_type_id = rt.id
      ORDER BY r.room_number
    `);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching rooms:', error);
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
});

// Get room by ID
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT r.*, rt.type_name, rt.description as type_description
      FROM rooms r
      JOIN room_types rt ON r.room_type_id = rt.id
      WHERE r.id = ?
    `, [req.params.id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Room not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching room:', error);
    res.status(500).json({ error: 'Failed to fetch room' });
  }
});

// ⚠️ Important: move this BEFORE the "/:id" route to avoid conflicts
// Get available rooms
router.get('/available/rooms', async (req, res) => {
  try {
    const { check_in, check_out } = req.query;
    
    let query = `
      SELECT r.*, rt.type_name, rt.description as type_description
      FROM rooms r
      JOIN room_types rt ON r.room_type_id = rt.id
      WHERE r.available = true
    `;
    
    const params = [];
    
    if (check_in && check_out) {
      query += ` AND r.id NOT IN (
        SELECT room_id FROM bookings 
        WHERE status IN ('confirmed', 'checked_in') 
        AND check_out > ? AND check_in < ?
      )`;
      params.push(check_in, check_out);
    }
    
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching available rooms:', error);
    res.status(500).json({ error: 'Failed to fetch available rooms' });
  }
});

// ✅ New: Rooms with active bookings
router.get('/with-bookings/active', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT r.id AS room_id, r.name AS room_name, r.room_number, r.price, r.available,
             rt.type_name,
             b.id AS booking_id, b.guest_name, b.check_in, b.check_out, b.status
      FROM rooms r
      JOIN room_types rt ON r.room_type_id = rt.id
      LEFT JOIN bookings b 
        ON r.id = b.room_id 
        AND b.status IN ('confirmed', 'checked_in')
      ORDER BY r.room_number
    `);

    res.json(rows);
  } catch (error) {
    console.error('Error fetching rooms with active bookings:', error);
    res.status(500).json({ error: 'Failed to fetch rooms with bookings' });
  }
});

// ✅ New: Rooms with all bookings history
router.get('/with-bookings/all', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT r.id AS room_id, r.name AS room_name, r.room_number, r.price,
             rt.type_name,
             b.id AS booking_id, b.guest_name, b.check_in, b.check_out, b.status
      FROM rooms r
      JOIN room_types rt ON r.room_type_id = rt.id
      LEFT JOIN bookings b ON r.id = b.room_id
      ORDER BY r.room_number, b.check_in DESC
    `);

    res.json(rows);
  } catch (error) {
    console.error('Error fetching rooms with all bookings:', error);
    res.status(500).json({ error: 'Failed to fetch rooms with all bookings' });
  }
});

// Create new room
router.post('/', async (req, res) => {
  try {
    const { name, room_number, room_type_id, price, description, servant_name, servant_contact, images } = req.body;

    // Check if room number already exists
    const [existingRoom] = await pool.query('SELECT id FROM rooms WHERE room_number = ?', [room_number]);
    if (existingRoom.length > 0) {
      return res.status(400).json({ error: 'Room number already exists' });
    }

    const [result] = await pool.query(`
      INSERT INTO rooms (name, room_number, room_type_id, price, description, servant_name, servant_contact, images)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [name, room_number, room_type_id, price, description, servant_name, servant_contact, JSON.stringify(images)]);

    const [newRoom] = await pool.query(`
      SELECT r.*, rt.type_name, rt.description as type_description
      FROM rooms r
      JOIN room_types rt ON r.room_type_id = rt.id
      WHERE r.id = ?
    `, [result.insertId]);

    res.status(201).json(newRoom[0]);
  } catch (error) {
    console.error('Error creating room:', error);
    res.status(500).json({ error: 'Failed to create room' });
  }
});

// Update room
router.put('/:id', async (req, res) => {
  try {
    const { name, room_number, room_type_id, price, description, servant_name, servant_contact, images, available } = req.body;

    // Check if room number already exists (excluding current room)
    const [existingRoom] = await pool.query(
      'SELECT id FROM rooms WHERE room_number = ? AND id != ?', 
      [room_number, req.params.id]
    );
    if (existingRoom.length > 0) {
      return res.status(400).json({ error: 'Room number already exists' });
    }

    const [result] = await pool.query(`
      UPDATE rooms 
      SET name = ?, room_number = ?, room_type_id = ?, price = ?, description = ?, 
          servant_name = ?, servant_contact = ?, images = ?, available = ?
      WHERE id = ?
    `, [name, room_number, room_type_id, price, description, servant_name, servant_contact, JSON.stringify(images), available, req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Room not found' });
    }

    const [updatedRoom] = await pool.query(`
      SELECT r.*, rt.type_name, rt.description as type_description
      FROM rooms r
      JOIN room_types rt ON r.room_type_id = rt.id
      WHERE r.id = ?
    `, [req.params.id]);

    res.json(updatedRoom[0]);
  } catch (error) {
    console.error('Error updating room:', error);
    res.status(500).json({ error: 'Failed to update room' });
  }
});

// Delete room
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM rooms WHERE id = ?', [req.params.id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Room not found' });
    }
    
    res.json({ message: 'Room deleted successfully' });
  } catch (error) {
    console.error('Error deleting room:', error);
    res.status(500).json({ error: 'Failed to delete room' });
  }
});

// Get room types
router.get('/types/all', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM room_types ORDER BY type_name');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching room types:', error);
    res.status(500).json({ error: 'Failed to fetch room types' });
  }
});

module.exports = router;
