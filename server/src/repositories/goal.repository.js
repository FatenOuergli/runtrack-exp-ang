const { pool } = require('../config/db');

const GOAL_SELECT = `
    SELECT
        g.id,
        g.user_id,
        g.title,
        g.target_distance_km,
        g.period_type,
        g.start_date,
        g.end_date,
        g.created_at,

        COALESCE(ROUND(SUM(s.distance_km), 2), 0)
            AS current_distance_km,

        CASE
            WHEN COALESCE(SUM(s.distance_km), 0) >= g.target_distance_km
                THEN 'completed'
            WHEN g.end_date < CURDATE()
                THEN 'expired'
            ELSE 'active'
        END AS status

    FROM goals g

    LEFT JOIN running_sessions s
        ON s.user_id = g.user_id
        AND s.run_date BETWEEN g.start_date AND g.end_date
`;

async function create(goalData) {
    const {
        user_id,
        title,
        target_distance_km,
        period_type,
        start_date,
        end_date
    } = goalData;

    const [result] = await pool.execute(
        `INSERT INTO goals
        (user_id, title, target_distance_km, period_type, start_date, end_date)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
            user_id,
            title,
            target_distance_km,
            period_type,
            start_date,
            end_date
        ]
    );

    return result.insertId;
}

async function findAllByUserId(user_id) {
    const [rows] = await pool.execute(
        `${GOAL_SELECT}
         WHERE g.user_id = ?
         GROUP BY g.id
         ORDER BY g.start_date DESC`,
        [user_id]
    );

    return rows;
}

async function findByIdAndUserId(id, user_id) {
    const [rows] = await pool.execute(
        `${GOAL_SELECT}
         WHERE g.id = ? AND g.user_id = ?
         GROUP BY g.id`,
        [id, user_id]
    );

    return rows[0] || null;
}

async function update(id, user_id, goalData) {
    const {
        title,
        target_distance_km,
        period_type,
        start_date,
        end_date
    } = goalData;

    const [result] = await pool.execute(
        `UPDATE goals
         SET title = ?,
             target_distance_km = ?,
             period_type = ?,
             start_date = ?,
             end_date = ?
         WHERE id = ? AND user_id = ?`,
        [
            title,
            target_distance_km,
            period_type,
            start_date,
            end_date,
            id,
            user_id
        ]
    );

    return result.affectedRows;
}

async function remove(id, user_id) {
    const [result] = await pool.execute(
        `DELETE FROM goals
         WHERE id = ? AND user_id = ?`,
        [id, user_id]
    );

    return result.affectedRows;
}

module.exports = {
    create,
    findAllByUserId,
    findByIdAndUserId,
    update,
    remove
};