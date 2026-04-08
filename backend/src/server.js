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
const tempDir = path.join(uploadsDir, 'temp');

[uploadsDir, tempDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

/* ---------------- MIDDLEWARE ---------------- */
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

app.use('/uploads', express.static(uploadsDir));

/* ---------------- ROUTES ---------------- */
const authRoutes = require('./routes/auth');
const leadsRoutes = require('./routes/leads');
const dealersRoutes = require('./routes/dealers');
const uploadRoutes = require('./routes/upload');
const reportsRoutes = require('./routes/reports');
const dashboardRoutes = require('./routes/dashboard');
const campaignRoutes = require('./routes/campaign');
const adminRoutes = require('./routes/admin');

app.use('/api/auth', authRoutes);
app.use('/api/leads', leadsRoutes);
app.use('/api/dealers', dealersRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/campaign', campaignRoutes);
app.use('/api/admin', adminRoutes);

/* ---------------- HEALTH CHECK ---------------- */
app.get('/api/health', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT 1');
    res.json({
      status: "OK",
      database: "HEALTHY",
      message: "Tata Motors CRM API is running",
      time: new Date()
    });
  } catch (error) {
    res.status(503).json({
      status: "ERROR",
      database: "UNHEALTHY",
      error: error.message
    });
  }
});

/* ---------------- ERROR HANDLER ---------------- */
// IMPORTANT: Error middleware should be last
app.use(errorMiddleware);

/* ---------------- START SERVER ---------------- */
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV || 'production'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  // server.close(() => process.exit(1));
});

module.exports = app;