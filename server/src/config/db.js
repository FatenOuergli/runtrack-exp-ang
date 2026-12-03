
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from server/.env
dotenv.config({
    path: path.resolve(__dirname, '../../.env')
});

// Centralized MySQL connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test the database connection
async function testConnection() {
    let connection;

    try {
        connection = await pool.getConnection();

        console.log('MySQL connected successfully!');
        console.log(`Database: ${process.env.DB_NAME}`);

        return true;
    } catch (error) {
        console.error('MySQL connection failed:', error.message);
        return false;
    } finally {
        if (connection) {
            connection.release();
        }
    }
}

module.exports = {
    pool,
    testConnection
};
