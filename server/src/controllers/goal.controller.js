const goalService = require('../services/goal.service');

function getGoalId(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({
            message: 'Invalid goal ID.'
        });

        return null;
    }

    return id;
}

// POST /api/goals
async function createGoal(req, res) {
    try {
        const goal = await goalService.createGoal(req.user.id, req.body);

        res.status(201).json({
            message: 'Goal created successfully.',
            data: goal
        });
    } catch (error) {
        console.error('Create goal error:', error.message);

        res.status(400).json({
            message: error.message
        });
    }
}

// GET /api/goals
async function getAllGoals(req, res) {
    try {
        const goals = await goalService.getAllGoals(req.user.id);

        res.status(200).json({
            data: goals
        });
    } catch (error) {
        console.error('Get goals error:', error.message);

        res.status(500).json({
            message: 'Failed to retrieve goals.'
        });
    }
}

// GET /api/goals/:id
async function getGoalById(req, res) {
    const id = getGoalId(req, res);
    if (id === null) return;

    try {
        const goal = await goalService.getGoalById(id, req.user.id);

        res.status(200).json({
            data: goal
        });
    } catch (error) {
        if (error.message === 'Goal not found.') {
            return res.status(404).json({
                message: error.message
            });
        }

        console.error('Get goal error:', error.message);

        res.status(500).json({
            message: 'Failed to retrieve goal.'
        });
    }
}

// PUT /api/goals/:id
async function updateGoal(req, res) {
    const id = getGoalId(req, res);
    if (id === null) return;

    try {
        const goal = await goalService.updateGoal(id, req.user.id, req.body);

        res.status(200).json({
            message: 'Goal updated successfully.',
            data: goal
        });
    } catch (error) {
        if (error.message === 'Goal not found.') {
            return res.status(404).json({
                message: error.message
            });
        }

        console.error('Update goal error:', error.message);

        res.status(400).json({
            message: error.message
        });
    }
}

// DELETE /api/goals/:id
async function deleteGoal(req, res) {
    const id = getGoalId(req, res);
    if (id === null) return;

    try {
        const result = await goalService.deleteGoal(id, req.user.id);

        res.status(200).json(result);
    } catch (error) {
        if (error.message === 'Goal not found.') {
            return res.status(404).json({
                message: error.message
            });
        }

        console.error('Delete goal error:', error.message);

        res.status(500).json({
            message: 'Failed to delete goal.'
        });
    }
}

module.exports = {
    createGoal,
    getAllGoals,
    getGoalById,
    updateGoal,
    deleteGoal
};