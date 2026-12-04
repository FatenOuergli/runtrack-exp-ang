
const { pool } = require('../config/db');

// 1. Overall running statistics
async function getOverview(user_id) {
    const [rows] = await pool.execute(
        `SELECT
            COUNT(*) AS total_sessions,
            COALESCE(ROUND(SUM(distance_km), 2), 0) AS total_distance_km,
            COALESCE(SUM(duration_seconds), 0) AS total_duration_seconds,
            CASE
                WHEN SUM(distance_km) > 0
                THEN ROUND(SUM(duration_seconds) / SUM(distance_km))
                ELSE 0
            END AS average_pace_sec_per_km
         FROM running_sessions
         WHERE user_id = ?`,
        [user_id]
    );

    return rows[0];
}

// 2. Monthly statistics for a specific year
async function getMonthlyTrends(user_id, year) {
    const [rows] = await pool.execute(
        `SELECT
            MONTH(run_date) AS month_number,
            ROUND(SUM(distance_km), 2) AS total_distance_km,
            SUM(duration_seconds) AS total_duration_seconds,
            COUNT(*) AS total_sessions,
            ROUND(SUM(duration_seconds) / SUM(distance_km)) 
                AS average_pace_sec_per_km
         FROM running_sessions
         WHERE user_id = ?
           AND YEAR(run_date) = ?
         GROUP BY MONTH(run_date)
         ORDER BY month_number`,
        [user_id, year]
    );

    return rows;
}

// 3. Yearly statistics
async function getYearlyTrends(user_id) {
    const [rows] = await pool.execute(
        `SELECT
            YEAR(run_date) AS year,
            ROUND(SUM(distance_km), 2) AS total_distance_km,
            SUM(duration_seconds) AS total_duration_seconds,
            COUNT(*) AS total_sessions,
            ROUND(SUM(duration_seconds) / SUM(distance_km))
                AS average_pace_sec_per_km
         FROM running_sessions
         WHERE user_id = ?
         GROUP BY YEAR(run_date)
         ORDER BY year`,
        [user_id]
    );

    return rows;
}

// 4. Statistics grouped by workout type
async function getWorkoutBreakdown(user_id) {
    const [rows] = await pool.execute(
        `SELECT
            run_type,
            COUNT(*) AS total_sessions,
            ROUND(SUM(distance_km), 2) AS total_distance_km,
            SUM(duration_seconds) AS total_duration_seconds,
            ROUND(SUM(duration_seconds) / SUM(distance_km))
                AS average_pace_sec_per_km
         FROM running_sessions
         WHERE user_id = ?
         GROUP BY run_type
         ORDER BY total_distance_km DESC`,
        [user_id]
    );

    return rows;
}

// 5. Statistics between two dates (inclusive)
async function getStatsBetweenDates(user_id, start_date, end_date) {
    const [rows] = await pool.execute(
        `SELECT
            COUNT(*) AS total_sessions,
            COALESCE(ROUND(SUM(distance_km), 2), 0) AS total_distance_km,
            COALESCE(SUM(duration_seconds), 0) AS total_duration_seconds,
            CASE
                WHEN SUM(distance_km) > 0
                THEN ROUND(SUM(duration_seconds) / SUM(distance_km))
                ELSE 0
            END AS average_pace_sec_per_km
         FROM running_sessions
         WHERE user_id = ?
           AND run_date >= ?
           AND run_date <= ?`,
        [user_id, start_date, end_date]
    );

    return rows[0];
}

// 6. Active weeks for weekly streak calculation
// WEEKDAY() uses Monday = 0 and Sunday = 6.
async function getActiveWeeks(user_id) {
    const [rows] = await pool.execute(
        `SELECT DISTINCT
            DATE_FORMAT(
                DATE_SUB(run_date, INTERVAL WEEKDAY(run_date) DAY),
                '%Y-%m-%d'
            ) AS week_start
         FROM running_sessions
         WHERE user_id = ?
         ORDER BY week_start DESC`,
        [user_id]
    );

    return rows;
}


module.exports = {
    getOverview,
    getMonthlyTrends,
    getYearlyTrends,
    getWorkoutBreakdown,
    getStatsBetweenDates,
    getActiveWeeks
};
