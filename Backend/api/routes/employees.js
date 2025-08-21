const express = require('express');
const router = express.Router();
const pool = require('../database/sql');

// Get all employees
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM employees ORDER BY created_at DESC');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

// Get employee by ID
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM employees WHERE id = ?', [req.params.id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching employee:', error);
    res.status(500).json({ error: 'Failed to fetch employee' });
  }
});

// Create new employee
router.post('/', async (req, res) => {
  try {
    const { name, cnic, contact, email, salary, position, department } = req.body;

    // Check if email already exists
    const [existingEmail] = await pool.query('SELECT id FROM employees WHERE email = ?', [email]);
    if (existingEmail.length > 0) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    // Check if CNIC already exists
    const [existingCnic] = await pool.query('SELECT id FROM employees WHERE cnic = ?', [cnic]);
    if (existingCnic.length > 0) {
      return res.status(400).json({ error: 'CNIC already exists' });
    }

    const [result] = await pool.query(`
      INSERT INTO employees (name, cnic, contact, email, salary, position, department)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [name, cnic, contact, email, salary, position, department]);

    const [newEmployee] = await pool.query('SELECT * FROM employees WHERE id = ?', [result.insertId]);
    res.status(201).json(newEmployee[0]);
  } catch (error) {
    console.error('Error creating employee:', error);
    res.status(500).json({ error: 'Failed to create employee' });
  }
});

// Update employee
router.put('/:id', async (req, res) => {
  try {
    const { name, cnic, contact, email, salary, position, department } = req.body;

    // Check if email already exists (excluding current employee)
    const [existingEmail] = await pool.query(
      'SELECT id FROM employees WHERE email = ? AND id != ?', 
      [email, req.params.id]
    );
    if (existingEmail.length > 0) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    // Check if CNIC already exists (excluding current employee)
    const [existingCnic] = await pool.query(
      'SELECT id FROM employees WHERE cnic = ? AND id != ?', 
      [cnic, req.params.id]
    );
    if (existingCnic.length > 0) {
      return res.status(400).json({ error: 'CNIC already exists' });
    }

    const [result] = await pool.query(`
      UPDATE employees 
      SET name = ?, cnic = ?, contact = ?, email = ?, salary = ?, position = ?, department = ?
      WHERE id = ?
    `, [name, cnic, contact, email, salary, position, department, req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const [updatedEmployee] = await pool.query('SELECT * FROM employees WHERE id = ?', [req.params.id]);
    res.json(updatedEmployee[0]);
  } catch (error) {
    console.error('Error updating employee:', error);
    res.status(500).json({ error: 'Failed to update employee' });
  }
});

// Delete employee
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM employees WHERE id = ?', [req.params.id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Error deleting employee:', error);
    res.status(500).json({ error: 'Failed to delete employee' });
  }
});

module.exports = router;
