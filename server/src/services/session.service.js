
const sessionRepository = require('../repositories/session.repository');

const ALLOWED_RUN_TYPES = [
    'easy',
    'recovery',
    'long_run',
    'interval_training'
];

// Validate and normalize session input
function validateSessionData(data) {
    const {
        run_date,
        distance_km,
        duration_seconds,
        run_type,
        notes
    } = data;

    // Required fields
    if (
        run_date === undefined ||
        distance_km === undefined ||
        duration_seconds === undefined ||
        !run_type
    ) {
        throw new Error('Date, distance, duration and run type are required.');
    }

    // Validate date format and actual calendar date
    if (
        typeof run_date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(run_date)
    ) {
        throw new Error('Date must use YYYY-MM-DD format.');
    }

    const parsedDate = new Date(`${run_date}T00:00:00Z`);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== run_date
    ) {
        throw new Error('Invalid running session date.');
    }

    // Validate distance
    const distance = Number(distance_km);

    if (!Number.isFinite(distance) || distance <= 0 || distance > 9999.99) {
        throw new Error('Distance must be greater than 0 and at most 9999.99 km.');
    }

    // Validate duration
    const duration = Number(duration_seconds);

    if (
        !Number.isInteger(duration) ||
        duration <= 0 ||
        duration > 4294967295
    ) {
        throw new Error('Duration must be a positive number of seconds.');
    }

    // Validate workout type
    if (!ALLOWED_RUN_TYPES.includes(run_type)) {
        throw new Error('Invalid running session type.');
    }

    // Validate notes
    if (notes !== undefined && notes !== null && typeof notes !== 'string') {
        throw new Error('Notes must be text.');
    }

    // Calculate pace on the backend
    const avg_pace_sec_per_km = Math.round(duration / distance);

    return {
        run_date,
        distance_km: distance,
        duration_seconds: duration,
        avg_pace_sec_per_km,
        run_type,
        notes: notes ? notes.trim() : null
    };
}

// Create a running session
async function createSession(user_id, data) {
    const sessionData = validateSessionData(data);

    return sessionRepository.create({
        user_id,
        ...sessionData
    });
}

// Retrieve all sessions belonging to the user
async function getAllSessions(user_id) {
    return sessionRepository.findAllByUserId(user_id);
}

// Retrieve one session
async function getSessionById(id, user_id) {
    const session = await sessionRepository.findByIdAndUserId(id, user_id);

    if (!session) {
        throw new Error('Running session not found.');
    }

    return session;
}

// Update a session
async function updateSession(id, user_id, data) {
    const sessionData = validateSessionData(data);

    const session = await sessionRepository.update(
        id,
        user_id,
        sessionData
    );

    if (!session) {
        throw new Error('Running session not found.');
    }

    return session;
}

// Delete a session
async function deleteSession(id, user_id) {
    const deleted = await sessionRepository.remove(id, user_id);

    if (!deleted) {
        throw new Error('Running session not found.');
    }

    return true;
}

module.exports = {
    createSession,
    getAllSessions,
    getSessionById,
    updateSession,
    deleteSession
};
