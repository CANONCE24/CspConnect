'use strict';
require('dotenv').config({ quiet: true });
const mysql = require('mysql2/promise');
const isProduction = process.env.NODE_ENV === 'production';
const connectionLimit = Number(process.env.DB_CONNECTION_LIMIT || 2);
if (!Number.isInteger(connectionLimit) || connectionLimit < 1 || connectionLimit > 100) {
  throw new Error('DB_CONNECTION_LIMIT must be an integer between 1 and 100.');
}
const poolConfig = {
  host: process.env.DATABASE_HOST || process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DATABASE_PORT || process.env.DB_PORT || 3306),
  user: process.env.DATABASE_USER || process.env.DB_USER || 'root',
  password: process.env.DATABASE_PASSWORD || process.env.DB_PASSWORD || '',
  database: process.env.DATABASE_NAME || process.env.DB_NAME || 'cspc_feedback_db',
  waitForConnections: true,
  // Queue dashboard queries instead of exhausting small hosted database quotas.
  connectionLimit, maxIdle: Math.max(0, connectionLimit - 1), idleTimeout: 30000,
  queueLimit: 50, charset: 'utf8mb4', timezone: 'Z',
  multipleStatements: false, supportBigNumbers: true, bigNumberStrings: false
};
// Filess.io and most cloud MySQL providers require SSL connections.
if (isProduction) {
  poolConfig.ssl = { rejectUnauthorized: true, ...(process.env.DB_SSL_CA ? {ca:process.env.DB_SSL_CA.replace(/\\n/g,'\n')} : {}) };
}
const pool = mysql.createPool(poolConfig);
// Driver parsing and database-generated timestamps both use UTC.
pool.pool.on('connection', connection => {
  connection.query("SET time_zone = '+00:00'", error => {
    if (error) connection.destroy();
  });
});
module.exports = { pool };
