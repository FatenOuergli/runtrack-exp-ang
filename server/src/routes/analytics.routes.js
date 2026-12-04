const express = require('express');
const router = express.Router();

const analyticsController = require('../controllers/analytics.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

// All analytics endpoints require authentication.
router.use(authenticateToken);

router.get('/overview', analyticsController.getOverview);

router.get('/monthly', analyticsController.getMonthlyTrends);

router.get('/yearly', analyticsController.getYearlyTrends);

router.get('/workout-breakdown', analyticsController.getWorkoutBreakdown);

router.get('/comparisons', analyticsController.getPeriodComparisons);

router.get('/streak', analyticsController.getWeeklyStreak);

router.get('/dashboard', analyticsController.getDashboardAnalytics);

module.exports = router;