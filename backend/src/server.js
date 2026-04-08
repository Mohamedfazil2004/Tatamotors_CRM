const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

/* ---------------- CREATE UPLOAD FOLDER ---------------- */

const uploadsDir = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

/* ---------------- MIDDLEWARE ---------------- */

app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    'https://tata-cm.vercel.app',
    'https://tatacrm-production.up.railway.app'
  ],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.use('/uploads', express.static(uploadsDir));

/* ---------------- ROOT ROUTE ---------------- */

app.get('/', (req, res) => {
  res.json({
    message: "Tata Motors CRM Backend Running 🚀",
    health: "/api/health"
  });
});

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

app.get('/api/health', (req, res) => {
  res.json({
    status: "OK",
    message: "Tata Motors CRM API is running",
    time: new Date()
  });
});

/* ---------------- ERROR HANDLER ---------------- */

app.use((err, req, res, next) => {

  console.error(err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error"
  });

});

/* ---------------- START SERVER ---------------- */

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

module.exports = app;