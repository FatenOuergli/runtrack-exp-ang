const achievementService = require('../services/achievement.service');

// GET /api/achievements
async function getUserAchievements(req, res) {
    try {
        const data = await achievementService.getUserAchievements(
            req.user.id
        );

        res.status(200).json({ data });
    } catch (error) {
        console.error('Get achievements error:', error.message);

        res.status(500).json({
            message: 'Failed to retrieve achievements.'
        });
    }
}

// POST /api/achievements/evaluate
async function evaluateAchievements(req, res) {
    try {
        const data = await achievementService.evaluateAchievements(
            req.user.id
        );

        res.status(200).json({
            message: 'Achievement evaluation completed.',
            data
        });
    } catch (error) {
        console.error('Achievement evaluation error:', error.message);

        res.status(500).json({
            message: 'Failed to evaluate achievements.'
        });
    }
}

module.exports = {
    getUserAchievements,
    evaluateAchievements
};