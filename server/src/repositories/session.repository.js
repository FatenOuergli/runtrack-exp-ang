
const { pool } = require('../config/db');

// Create a new running session
async function create({
    user_id,
    run_date,
    distance_km,
    duration_seconds,
    avg_pace_sec_per_km,
    run_type,
    notes
}) {
    const [result] = await pool.execute(
        `INSERT INTO running_sessions
        (user_id, run_date, distance_km, duration_seconds,
         avg_pace_sec_per_km, run_type, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            user_id,
            run_date,
            distance_km,
            duration_seconds,
            avg_pace_sec_per_km,
            run_type,
            notes || null
        ]
    );

    return findByIdAndUserId(result.insertId, user_id);
}

// Retrieve all sessions belonging to one user
async function findAllByUserId(user_id) {
    const [rows] = await pool.execute(
        `SELECT * FROM running_sessions
         WHERE user_id = ?
         ORDER BY run_date DESC, id DESC`,
        [user_id]
    );

    return rows;
}

// Retrieve one session, ensuring it belongs to the user
async function findByIdAndUserId(id, user_id) {
    const [rows] = await pool.execute(
        `SELECT * FROM running_sessions
         WHERE id = ? AND user_id = ?`,
        [id, user_id]
    );

    return rows[0] || null;
}

// Update a session belonging to the user
async function update(id, user_id, {
    run_date,
    distance_km,
    duration_seconds,
    avg_pace_sec_per_km,
    run_type,
    notes
}) {
    // First verify that this session belongs to the user
    const existingSession = await findByIdAndUserId(id, user_id);

    if (!existingSession) {
        return null;
    }

    await pool.execute(
        `UPDATE running_sessions
         SET run_date = ?,
             distance_km = ?,
             duration_seconds = ?,
             avg_pace_sec_per_km = ?,
             run_type = ?,
             notes = ?
         WHERE id = ? AND user_id = ?`,
        [
            run_date,
            distance_km,
            duration_seconds,
            avg_pace_sec_per_km,
            run_type,
            notes,
            id,
            user_id
        ]
    );

    return findByIdAndUserId(id, user_id);
}


// Delete a session belonging to the user
async function remove(id, user_id) {
    const [result] = await pool.execute(
        `DELETE FROM running_sessions
         WHERE id = ? AND user_id = ?`,
        [id, user_id]
    );

    return result.affectedRows > 0;
}

module.exports = {
    create,
    findAllByUserId,
    findByIdAndUserId,
    update,
    remove
};
