const express = require('express');
const router = express.Router();

const achievementController = require('../controllers/achievement.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

// All achievement endpoints require authentication.
router.use(authenticateToken);

// Retrieve all available and unlocked achievements.
router.get('/', achievementController.getUserAchievements);

// Evaluate the user's progress and award new badges.
router.post('/evaluate', achievementController.evaluateAchievements);

module.exports = router;