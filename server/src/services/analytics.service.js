
const analyticsRepository = require('../repositories/analytics.repository');

const MONTH_NAMES = [
    'January', 'February', 'March', 'April',
    'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December'
];

// Validate the requested year
function validateYear(year) {
    const parsedYear = Number(year);

    if (
        !Number.isInteger(parsedYear) ||
        parsedYear < 1900 ||
        parsedYear > 2100
    ) {
        throw new Error('Invalid year. Provide a year between 1900 and 2100.');
    }

    return parsedYear;
}

// Normalize MySQL numeric values
function normalizeStats(stats) {
    return {
        total_sessions: Number(stats.total_sessions) || 0,
        total_distance_km: Number(stats.total_distance_km) || 0,
        total_duration_seconds: Number(stats.total_duration_seconds) || 0,
        average_pace_sec_per_km: Number(stats.average_pace_sec_per_km) || 0
    };
}

// 1. Retrieve overall statistics
async function getOverview(user_id) {
    const stats = await analyticsRepository.getOverview(user_id);
    return normalizeStats(stats);
}

// 2. Retrieve a complete 12-month dataset
async function getMonthlyTrends(user_id, year) {
    const selectedYear = validateYear(year);

    const rows = await analyticsRepository.getMonthlyTrends(
        user_id,
        selectedYear
    );

    // Create all 12 months, even when there are no sessions
    const monthlyData = MONTH_NAMES.map((month, index) => ({
        month_number: index + 1,
        month_name: month,
        total_distance_km: 0,
        total_duration_seconds: 0,
        total_sessions: 0,
        average_pace_sec_per_km: 0
    }));

    // Insert the actual database results
    rows.forEach(row => {
        const index = Number(row.month_number) - 1;

        if (index >= 0 && index < 12) {
            monthlyData[index] = {
                month_number: Number(row.month_number),
                month_name: MONTH_NAMES[index],
                total_distance_km: Number(row.total_distance_km) || 0,
                total_duration_seconds: Number(row.total_duration_seconds) || 0,
                total_sessions: Number(row.total_sessions) || 0,
                average_pace_sec_per_km:
                    Number(row.average_pace_sec_per_km) || 0
            };
        }
    });

    return {
        year: selectedYear,
        months: monthlyData
    };
}

// 3. Retrieve yearly statistics
async function getYearlyTrends(user_id) {
    const rows = await analyticsRepository.getYearlyTrends(user_id);

    return rows.map(row => ({
        year: Number(row.year),
        ...normalizeStats(row)
    }));
}

// 4. Retrieve statistics by workout type
async function getWorkoutBreakdown(user_id) {
    const rows = await analyticsRepository.getWorkoutBreakdown(user_id);

    return rows.map(row => ({
        run_type: row.run_type,
        ...normalizeStats(row)
    }));
}

// 5. Retrieve all dashboard analytics

async function getDashboardAnalytics(user_id, year = new Date().getFullYear()) {
    const selectedYear = validateYear(year);

    const [
        overview,
        monthlyTrends,
        yearlyTrends,
        workoutBreakdown,
        weeklyStreak,
        periodComparisons
    ] = await Promise.all([
        getOverview(user_id),
        getMonthlyTrends(user_id, selectedYear),
        getYearlyTrends(user_id),
        getWorkoutBreakdown(user_id),
        getWeeklyStreak(user_id),
        getPeriodComparisons(user_id)
    ]);

    return {
        overview,
        monthly_trends: monthlyTrends,
        yearly_trends: yearlyTrends,
        workout_breakdown: workoutBreakdown,
        weekly_streak: weeklyStreak,
        period_comparisons: periodComparisons
    };
}


// Convert a date to YYYY-MM-DD using local calendar dates
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

// Build a month-to-date period.
// dayLimit is clamped for shorter months.
function buildMonthPeriod(year, monthIndex, dayLimit) {
    const start = new Date(year, monthIndex, 1);
    const lastDay = new Date(year, monthIndex + 1, 0).getDate();
    const endDay = Math.min(dayLimit, lastDay);
    const end = new Date(year, monthIndex, endDay);

    return {
        start_date: formatDate(start),
        end_date: formatDate(end)
    };
}

// Calculate percentage change.
// Returns null when the baseline is zero.
function calculatePercentageChange(current, baseline) {
    if (baseline === 0) {
        return null;
    }

    return Number(
        (((current - baseline) / baseline) * 100).toFixed(2)
    );
}

// 6. Compare current month with previous periods
async function getPeriodComparisons(user_id, referenceDate = new Date()) {
    if (
        !(referenceDate instanceof Date) ||
        Number.isNaN(referenceDate.getTime())
    ) {
        throw new Error('Invalid comparison date.');
    }

    const currentYear = referenceDate.getFullYear();
    const currentMonth = referenceDate.getMonth();
    const elapsedDays = referenceDate.getDate();

    // Current month-to-date
    const currentPeriod = buildMonthPeriod(
        currentYear,
        currentMonth,
        elapsedDays
    );

    // Previous month, same elapsed day range
    const previousPeriod = buildMonthPeriod(
        currentYear,
        currentMonth - 1,
        elapsedDays
    );

    // Three preceding months, using the same elapsed day range
    const previousThreePeriods = [1, 2, 3].map(offset =>
        buildMonthPeriod(
            currentYear,
            currentMonth - offset,
            elapsedDays
        )
    );

    // Retrieve all periods concurrently
    const [
        currentRaw,
        previousRaw,
        ...previousThreeRaw
    ] = await Promise.all([
        analyticsRepository.getStatsBetweenDates(
            user_id,
            currentPeriod.start_date,
            currentPeriod.end_date
        ),
        analyticsRepository.getStatsBetweenDates(
            user_id,
            previousPeriod.start_date,
            previousPeriod.end_date
        ),
        ...previousThreePeriods.map(period =>
            analyticsRepository.getStatsBetweenDates(
                user_id,
                period.start_date,
                period.end_date
            )
        )
    ]);

    const current = normalizeStats(currentRaw);
    const previous = normalizeStats(previousRaw);

    const previousThreeMonths = previousThreeRaw.map(normalizeStats);

    // Average monthly distance across the three comparison periods
    const averageDistance =
        previousThreeMonths.reduce(
            (sum, month) => sum + month.total_distance_km,
            0
        ) / 3;

    // Weighted average pace across the three periods
    const combinedThreeMonthDistance =
        previousThreeMonths.reduce(
            (sum, month) => sum + month.total_distance_km,
            0
        );

    const combinedThreeMonthDuration =
        previousThreeMonths.reduce(
            (sum, month) => sum + month.total_duration_seconds,
            0
        );

    const averagePace = combinedThreeMonthDistance > 0
        ? Math.round(
            combinedThreeMonthDuration / combinedThreeMonthDistance
        )
        : 0;

    const threeMonthAverage = {
        total_distance_km: Number(averageDistance.toFixed(2)),
        average_pace_sec_per_km: averagePace
    };

    return {
        comparison_period: {
            current: currentPeriod,
            previous_month: previousPeriod,
            previous_three_months: previousThreePeriods
        },

        current_month: current,
        previous_month: previous,

        changes_vs_previous_month: {
            distance_km: Number(
                (current.total_distance_km - previous.total_distance_km)
                    .toFixed(2)
            ),
            distance_percent: calculatePercentageChange(
                current.total_distance_km,
                previous.total_distance_km
            ),
            pace_seconds_per_km:
                current.average_pace_sec_per_km -
                previous.average_pace_sec_per_km,
            pace_percent: calculatePercentageChange(
                current.average_pace_sec_per_km,
                previous.average_pace_sec_per_km
            )
        },

        previous_three_months_average: threeMonthAverage,

        changes_vs_three_month_average: {
            distance_km: Number(
                (current.total_distance_km -
                    threeMonthAverage.total_distance_km).toFixed(2)
            ),
            distance_percent: calculatePercentageChange(
                current.total_distance_km,
                threeMonthAverage.total_distance_km
            ),
            pace_seconds_per_km:
                current.average_pace_sec_per_km -
                threeMonthAverage.average_pace_sec_per_km,
            pace_percent: calculatePercentageChange(
                current.average_pace_sec_per_km,
                threeMonthAverage.average_pace_sec_per_km
            )
        }
    };
}

function getMondayOfWeek(date) {
    const monday = new Date(Date.UTC(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
    ));

    const day = monday.getUTCDay();

    // Sunday = 0, Monday = 1
    const daysSinceMonday = (day + 6) % 7;

    monday.setUTCDate(monday.getUTCDate() - daysSinceMonday);

    return monday;
}

function formatUTCDate(date) {
    return date.toISOString().slice(0, 10);
}

// 7. Calculate consecutive active weeks
async function getWeeklyStreak(user_id, referenceDate = new Date()) {
    if (
        !(referenceDate instanceof Date) ||
        Number.isNaN(referenceDate.getTime())
    ) {
        throw new Error('Invalid streak reference date.');
    }

    const activeWeeks = await analyticsRepository.getActiveWeeks(user_id);

    const activeWeekSet = new Set(
        activeWeeks.map(row => row.week_start)
    );

    const currentWeek = getMondayOfWeek(referenceDate);

    const currentWeekKey = formatUTCDate(currentWeek);

    // If the runner has not trained this week yet,
    // carry forward last week's streak while the current
    // week is still in progress.
    const currentWeekIsActive = activeWeekSet.has(currentWeekKey);

    const streakAnchor = new Date(currentWeek);

    if (!currentWeekIsActive) {
        streakAnchor.setUTCDate(streakAnchor.getUTCDate() - 7);
    }

    let streak = 0;
    const cursor = new Date(streakAnchor);

    // Count consecutive active weeks backwards
    while (activeWeekSet.has(formatUTCDate(cursor))) {
        streak++;

        cursor.setUTCDate(cursor.getUTCDate() - 7);
    }

    const lastActiveWeek = streak > 0
        ? formatUTCDate(streakAnchor)
        : null;

    return {
        current_streak: streak,
        current_week_active: currentWeekIsActive,
        last_active_week: lastActiveWeek,
        current_week_start: currentWeekKey
    };
}


module.exports = {
 getOverview,
    getMonthlyTrends,
    getYearlyTrends,
    getWorkoutBreakdown,
    getDashboardAnalytics,
    getPeriodComparisons,
    getWeeklyStreak,
    getMondayOfWeek
};
