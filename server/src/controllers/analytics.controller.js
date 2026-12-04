const analyticsService = require('../services/analytics.service');

function getRequestedYear(req, res) {
    const year = req.query.year === undefined
        ? new Date().getFullYear()
        : Number(req.query.year);

    if (!Number.isInteger(year) || year < 1900 || year > 2100) {
        res.status(400).json({
            message: 'Year must be an integer between 1900 and 2100.'
        });

        return null;
    }

    return year;
}

// GET /api/analytics/overview
async function getOverview(req, res) {
    try {
        const data = await analyticsService.getOverview(req.user.id);

        res.status(200).json({ data });
    } catch (error) {
        console.error('Analytics overview error:', error.message);

        res.status(500).json({
            message: 'Failed to retrieve analytics overview.'
        });
    }
}

// GET /api/analytics/monthly?year=2026
async function getMonthlyTrends(req, res) {
    const year = getRequestedYear(req, res);
    if (year === null) return;

    try {
        const data = await analyticsService.getMonthlyTrends(
            req.user.id,
            year
        );

        res.status(200).json({ data });
    } catch (error) {
        console.error('Monthly analytics error:', error.message);

        res.status(500).json({
            message: 'Failed to retrieve monthly analytics.'
        });
    }
}

// GET /api/analytics/yearly
async function getYearlyTrends(req, res) {
    try {
        const data = await analyticsService.getYearlyTrends(req.user.id);

        res.status(200).json({ data });
    } catch (error) {
        console.error('Yearly analytics error:', error.message);

        res.status(500).json({
            message: 'Failed to retrieve yearly analytics.'
        });
    }
}

// GET /api/analytics/workout-breakdown
async function getWorkoutBreakdown(req, res) {
    try {
        const data = await analyticsService.getWorkoutBreakdown(req.user.id);

        res.status(200).json({ data });
    } catch (error) {
        console.error('Workout breakdown error:', error.message);

        res.status(500).json({
            message: 'Failed to retrieve workout breakdown.'
        });
    }
}

// GET /api/analytics/comparisons
async function getPeriodComparisons(req, res) {
    try {
        const data = await analyticsService.getPeriodComparisons(req.user.id);

        res.status(200).json({ data });
    } catch (error) {
        console.error('Period comparisons error:', error.message);

        res.status(500).json({
            message: 'Failed to retrieve period comparisons.'
        });
    }
}

// GET /api/analytics/streak
async function getWeeklyStreak(req, res) {
    try {
        const data = await analyticsService.getWeeklyStreak(req.user.id);

        res.status(200).json({ data });
    } catch (error) {
        console.error('Weekly streak error:', error.message);

        res.status(500).json({
            message: 'Failed to retrieve weekly streak.'
        });
    }
}

// GET /api/analytics/dashboard?year=2026
async function getDashboardAnalytics(req, res) {
    const year = getRequestedYear(req, res);
    if (year === null) return;

    try {
        const data = await analyticsService.getDashboardAnalytics(
            req.user.id,
            year
        );

        res.status(200).json({ data });
    } catch (error) {
        console.error('Dashboard analytics error:', error.message);

        res.status(500).json({
            message: 'Failed to retrieve dashboard analytics.'
        });
    }
}

module.exports = {
    getOverview,
    getMonthlyTrends,
    getYearlyTrends,
    getWorkoutBreakdown,
    getPeriodComparisons,
    getWeeklyStreak,
    getDashboardAnalytics
};