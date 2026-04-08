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
        success: false,
        message: "Please provide email and password"
      });
    }

    // 2. Database Fetch
    // We fetch everything to have the role and password_hash
    const [users] = await db.query(
      "SELECT id, email, password_hash, full_name, role FROM users WHERE email = ? AND is_active = TRUE",
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const user = users[0];

    // 3. Bcrypt Comparison
    // CRITICAL FIX: The user noted "bcrypt.compare receiving undefined". 
    // This was because 'password' column was actually 'password_hash' in DB.
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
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

    // 5. Response
    res.status(200).json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role
      }
    });

  } catch (error) {
    console.error("[LOGIN ERROR]:", error);
    next(error); // Pass to global error handler
  }
};

/**
 * @desc    Register user (Admin only or Public depending on requirements)
 * @route   POST /api/auth/register
 * @access  Public (for now)
 */
exports.register = async (req, res, next) => {
  try {
    const { username, email, password, full_name, role } = req.body;

    // 1. Validation
    if (!username || !email || !password || !full_name) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    // 2. Check if user exists
    const [existing] = await db.query("SELECT id FROM users WHERE email = ? OR username = ?", [email, username]);
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "User with this email or username already exists"
      });
    }

    // 3. Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 4. Insert
    const [result] = await db.query(
      "INSERT INTO users (username, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)",
      [username, email, hashedPassword, full_name, role || 'dealer']
    );

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      userId: result.insertId
    });

  } catch (error) {
    console.error("[REGISTER ERROR]:", error);
    next(error);
  }
};

/**
 * @desc    Logout user
 * @route   POST /api/auth/logout
 * @access  Private
 */
exports.logout = async (req, res) => {
  // Since we use JWT, logout is usually handled on frontend by removing token.
  // However, we return a success message.
  res.status(200).json({
    success: true,
    message: "Logged out successfully (Please clear your token on frontend)"
  });
};
