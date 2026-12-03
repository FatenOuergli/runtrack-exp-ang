
const { pool } = require('../config/db');

// Find a user by email
async function findByEmail(email) {
    const [rows] = await pool.execute(
        'SELECT * FROM users WHERE email = ?',
        [email]
    );

    return rows[0] || null;
}

// Find a user by ID
async function findById(id) {
    const [rows] = await pool.execute(
        'SELECT * FROM users WHERE id = ?',
        [id]
    );

    return rows[0] || null;
}

// Create a new user
async function createUser({ full_name, email, password_hash }) {
    const [result] = await pool.execute(
        `INSERT INTO users (full_name, email, password_hash)
         VALUES (?, ?, ?)`,
        [full_name, email, password_hash]
    );

    return findById(result.insertId);
}

module.exports = {
    findByEmail,
    findById,
    createUser
};
