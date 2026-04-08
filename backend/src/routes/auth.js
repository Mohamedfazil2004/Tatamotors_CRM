const express = require('express');
const router = express.Router();
const { login, register, logout } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

// @route   POST /api/auth/register
router.post('/register', register);

// @route   POST /api/auth/login
router.post('/login', login);

// @route   POST /api/auth/logout
router.post('/logout', authenticate, logout);

// EMERGENCY FIX: Hit this URL in browser to fix DB if admin login fails:
// https://tatacrm-production.up.railway.app/api/auth/reset-admin-emergency
router.get('/reset-admin-emergency', async (req, res) => {
  try {
    const bcrypt = require('bcryptjs');
    const db = require('../config/database');
    const hash = await bcrypt.hash('Admin@2026', 10);
    await db.query(`
      INSERT INTO users (username, email, password_hash, full_name, role, is_active) 
      VALUES ('admin', 'admin@tatamotors.com', ?, 'System Administrator', 'admin', 1)
      ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), is_active = 1
    `, [hash]);
    res.json({ success: true, message: "CRITICAL FIX: Admin account reset/created successfully with password: Admin@2026" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Reset failed: " + err.message });
  }
});

module.exports = router;