const goalRepository = require('../repositories/goal.repository');

const ALLOWED_PERIOD_TYPES = ['monthly', 'yearly', 'custom'];

function validateGoalData(data) {
    const {
        title,
        target_distance_km,
        period_type,
        start_date,
        end_date
    } = data;

    if (!title || typeof title !== 'string' || !title.trim()) {
        throw new Error('Goal title is required.');
    }

    if (title.trim().length > 150) {
        throw new Error('Goal title cannot exceed 150 characters.');
    }

    const target = Number(target_distance_km);

    if (!Number.isFinite(target) || target <= 0 || target > 9999.99) {
        throw new Error('Target distance must be greater than 0 and at most 9999.99 km.');
    }

    if (!ALLOWED_PERIOD_TYPES.includes(period_type)) {
        throw new Error('Invalid goal period type.');
    }

    if (!isValidDate(start_date) || !isValidDate(end_date)) {
        throw new Error('Valid start and end dates are required (YYYY-MM-DD).');
    }

    if (start_date > end_date) {
        throw new Error('End date must be after or equal to start date.');
    }

    return {
        title: title.trim(),
        target_distance_km: target,
        period_type,
        start_date,
        end_date
    };
}

function isValidDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00Z`);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

function formatGoal(goal) {
    const target = Number(goal.target_distance_km);
    const current = Number(goal.current_distance_km);

    const progress = target > 0
        ? Math.min(100, Number(((current / target) * 100).toFixed(1)))
        : 0;

    return {
        ...goal,
        target_distance_km: target,
        current_distance_km: current,
        progress_percentage: progress
    };
}

async function createGoal(user_id, data) {
    const goalData = validateGoalData(data);

    const goalId = await goalRepository.create({
        user_id,
        ...goalData
    });

    const goal = await goalRepository.findByIdAndUserId(goalId, user_id);

    return formatGoal(goal);
}

async function getAllGoals(user_id) {
    const goals = await goalRepository.findAllByUserId(user_id);

    return goals.map(formatGoal);
}

async function getGoalById(id, user_id) {
    const goal = await goalRepository.findByIdAndUserId(id, user_id);

    if (!goal) {
        throw new Error('Goal not found.');
    }

    return formatGoal(goal);
}

async function updateGoal(id, user_id, data) {
    const existingGoal = await goalRepository.findByIdAndUserId(id, user_id);

    if (!existingGoal) {
        throw new Error('Goal not found.');
    }

    const goalData = validateGoalData(data);

    await goalRepository.update(id, user_id, goalData);

    return getGoalById(id, user_id);
}

async function deleteGoal(id, user_id) {
    const existingGoal = await goalRepository.findByIdAndUserId(id, user_id);

    if (!existingGoal) {
        throw new Error('Goal not found.');
    }

    await goalRepository.remove(id, user_id);

    return {
        message: 'Goal deleted successfully.'
    };
}

module.exports = {
    createGoal,
    getAllGoals,
    getGoalById,
    updateGoal,
    deleteGoal,
    validateGoalData,
    formatGoal
};