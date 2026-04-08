const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Helper to check connection
const checkConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log("✅ MySQL Connected Successfully to:", process.env.DB_NAME);
    connection.release();
    return true;
  } catch (error) {
    console.error("❌ MySQL Connection Failed:", error.message);
    return false;
  }
};

if (process.env.NODE_ENV !== 'test') {
  checkConnection();
}

module.exports = pool;