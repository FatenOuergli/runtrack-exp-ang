
const authService = require('../services/auth.service');

// POST /api/auth/register
async function register(req, res) {
    try {
        const { full_name, email, password } = req.body;

        const result = await authService.register({
            full_name,
            email,
            password
        });

        return res.status(201).json({
            success: true,
            message: 'Account created successfully.',
            data: result
        });

    } catch (error) {
        const status = error.message === 'Email is already registered.'
            ? 409
            : 400;

        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
}

// POST /api/auth/login
async function login(req, res) {
    try {
        const { email, password } = req.body;

        const result = await authService.login({
            email,
            password
        });

        return res.status(200).json({
            success: true,
            message: 'Login successful.',
            data: result
        });

    } catch (error) {
        const status = error.message === 'Invalid email or password.'
            ? 401
            : 400;

        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
}

// GET /api/auth/me
function getMe(req, res) {
    return res.status(200).json({
        success: true,
        data: {
            user: req.user
        }
    });
}

module.exports = {
    register,
    login,
    getMe
};
