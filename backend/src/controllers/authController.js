const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1. Validation
    if (!email || !password) {
      return res.status(400).json({
        status: "error",
        message: "Email and password required"
      });
    }

    // 2. Database Fetch - Ensure we select 'password_hash' and correctly handle role
    const [users] = await db.query(
      "SELECT id, email, password_hash, full_name, role FROM users WHERE email = ? AND is_active = TRUE",
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        status: "error",
        message: "Invalid credentials"
      });
    }

    const user = users[0];

    // 3. Bcrypt Comparison - Correctly using 'password_hash' column
    if (!user.password_hash) {
      console.error("[AUTH ERROR]: Password hash missing in database for user:", email);
      return res.status(500).json({
        status: "error",
        message: "Server configuration error: password storage issue"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({
        status: "error",
        message: "Invalid credentials"
      });
    }

    // 4. JWT Generation
    const token = jwt.sign(
      { 
        id: user.id, 
        role: user.role,
        full_name: user.full_name 
      },
      process.env.JWT_SECRET || 'TataMotorsCRM_SuperSecret_Key_2026',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // 5. Response - Format requested by user
    res.status(200).json({
      status: "success",
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("[LOGIN API ERROR]:", error);
    next(error);
  }
};

/**
 * @desc    Register user
 * @route   POST /api/auth/register
 * @access  Public
 */
exports.register = async (req, res, next) => {
  try {
    const { username, email, password, full_name, role } = req.body;

    if (!email || !password || !full_name) {
      return res.status(400).json({
        status: "error",
        message: "Email, password and full name are required"
      });
    }

    const [existing] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(400).json({
        status: "error",
        message: "User with this email already exists"
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [result] = await db.query(
      "INSERT INTO users (username, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)",
      [username || email.split('@')[0], email, hashedPassword, full_name, role || 'dealer']
    );

    res.status(201).json({
      status: "success",
      message: "User registered successfully",
      user: {
        id: result.insertId,
        email,
        role: role || 'dealer'
      }
    });

  } catch (error) {
    console.error("[REGISTER API ERROR]:", error);
    next(error);
  }
};

/**
 * @desc    Logout user
 */
exports.logout = async (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Logged out successfully"
  });
};
