const mysql = require('mysql2/promise');
require('dotenv').config();

// Support both standard DB_ and MYSQL_ prefixes for Railway compatibility
const pool = mysql.createPool({
  host: process.env.MYSQLHOST || process.env.MYSQL_HOST || process.env.DB_HOST || 'localhost',
  port: process.env.MYSQLPORT || process.env.MYSQL_PORT || process.env.DB_PORT || 3306,
  user: process.env.MYSQLUSER || process.env.MYSQL_USER || process.env.DB_USER || 'root',
  password: process.env.MYSQLPASSWORD || process.env.MYSQL_PASSWORD || process.env.DB_PASSWORD || '',
  database: process.env.MYSQLDATABASE || process.env.MYSQL_DATABASE || process.env.DB_NAME || 'tatamotors_crm',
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
    console.log("✅ MySQL Connected Successfully");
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