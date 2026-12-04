const express = require('express');
const router = express.Router();

const goalController = require('../controllers/goal.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

// All goal endpoints require authentication.
router.use(authenticateToken);

// Create a goal
router.post('/', goalController.createGoal);

// Retrieve all goals belonging to the logged-in user
router.get('/', goalController.getAllGoals);

// Retrieve one goal
router.get('/:id', goalController.getGoalById);

// Update a goal
router.put('/:id', goalController.updateGoal);

// Delete a goal
router.delete('/:id', goalController.deleteGoal);

module.exports = router;