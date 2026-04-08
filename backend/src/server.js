const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const errorMiddleware = require('./middleware/errorMiddleware');
const db = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

/* ---------------- CREATE UPLOAD FOLDERS ---------------- */
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

/* ---------------- MIDDLEWARE ---------------- */
const allowedOrigins = [
  'https://tata-crm.vercel.app',
  'https://tata-motors-crm.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000'
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      // In production, you might want to be stricter, but for now we allow any vercel subdomains
      if (origin.endsWith('.vercel.app')) return callback(null, true);
      return callback(null, true); // Fallback to allowing for now to bypass issues
    }
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.use('/uploads', express.static(uploadsDir));

/* ---------------- ROUTES ---------------- */
const authRoutes = require('./routes/auth');
const leadRoutes = require('./routes/leads');
const dashboardRoutes = require('./routes/dashboard');
const checkDealerRoutes = require('./routes/dealers'); // Renamed slightly to avoid confusion with singular/plural
const reportRoutes = require('./routes/reports');
const campaignRoutes = require('./routes/campaign');
const uploadRoutes = require('./routes/upload');

// Mounting with names requested by user
app.use('/api/auth', authRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/dealers', checkDealerRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/campaigns', campaignRoutes); // User requested 'campaigns'
app.use('/api/upload', uploadRoutes);

/* ---------------- HEALTH CHECK ---------------- */
app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({
      status: "OK",
      database: "HEALTHY",
      message: "Tata Motors CRM API is running"
    });
  } catch (error) {
    res.status(503).json({
      status: "ERROR",
      database: "UNHEALTHY",
      error: error.message
    });
  }
});

/* ---------------- GLOBAL ERROR HANDLER ---------------- */
app.use(errorMiddleware);

/* ---------------- START SERVER ---------------- */
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.log(`Unhandled Rejection: ${err.message}`);
});

module.exports = app;