const { pool } = require('../config/db');

// Retrieve all predefined badge definitions.
async function findAllBadges() {
    const [rows] = await pool.execute(
        `SELECT
            id,
            code,
            name,
            description,
            criteria_type,
            threshold_value,
            icon_name
         FROM badges
         ORDER BY threshold_value ASC`
    );

    return rows;
}

// Retrieve badges already unlocked by a specific user.
async function findEarnedBadges(user_id) {
    const [rows] = await pool.execute(
        `SELECT
            b.id,
            b.code,
            b.name,
            b.description,
            b.criteria_type,
            b.threshold_value,
            b.icon_name,
            ub.unlocked_at
         FROM user_badges ub
         INNER JOIN badges b ON b.id = ub.badge_id
         WHERE ub.user_id = ?
         ORDER BY ub.unlocked_at DESC`,
        [user_id]
    );

    return rows;
}

// Retrieve the user's running statistics for achievement evaluation.
async function getUserAchievementStats(user_id) {
    const [rows] = await pool.execute(
        `SELECT
            COUNT(*) AS total_sessions,
            COALESCE(SUM(distance_km), 0) AS total_distance_km,
            COALESCE(MAX(distance_km), 0) AS longest_single_run_km
         FROM running_sessions
         WHERE user_id = ?`,
        [user_id]
    );

    return rows[0];
}

// Retrieve distinct active months for monthly streak calculations.
async function getActiveMonths(user_id) {
    const [rows] = await pool.execute(
        `SELECT DISTINCT
            YEAR(run_date) AS active_year,
            MONTH(run_date) AS active_month
         FROM running_sessions
         WHERE user_id = ?
         ORDER BY active_year ASC, active_month ASC`,
        [user_id]
    );

    return rows;
}

// Award a badge without creating duplicates.
async function awardBadge(user_id, badge_id) {
    const [result] = await pool.execute(
        `INSERT IGNORE INTO user_badges (user_id, badge_id)
         VALUES (?, ?)`,
        [user_id, badge_id]
    );

    return result.affectedRows === 1;
}

module.exports = {
    findAllBadges,
    findEarnedBadges,
    getUserAchievementStats,
    getActiveMonths,
    awardBadge
};