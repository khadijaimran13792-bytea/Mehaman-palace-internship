const mysql = require('mysql2');

const pool = mysql.createPool({
  connectionLimit: 10,
  host: process.env.MYSQL_HOST || 'b2ono8d7tfmzajnhawjd-mysql.services.clever-cloud.com',
  user: process.env.MYSQL_USER || 'urhfqk3pxurx8rqf',
  password: process.env.MYSQL_PASSWORD || 'tcNRCGMvyscmba4CPzF4',
  database: process.env.MYSQL_DATABASE || 'b2ono8d7tfmzajnhawjd',
  port: process.env.MYSQL_PORT || 3306,
});

// Promisify the pool
const promisePool = pool.promise();

if (!pool) {
  console.error('Failed to create database connection pool');
}
else {
  console.log('Database connection pool created successfully');
}

module.exports = promisePool;
