
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userRepository = require('../repositories/user.repository');

const SALT_ROUNDS = 10;
const TOKEN_EXPIRATION = '24h';

// Remove sensitive information before returning a user
function sanitizeUser(user) {
    const { password_hash, ...safeUser } = user;
    return safeUser;
}

// Generate JWT
function generateToken(user) {
    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: TOKEN_EXPIRATION
        }
    );
}

// REGISTER
async function register({ full_name, email, password }) {

    if (!full_name || !email || !password) {
        throw new Error('All fields are required.');
    }

    full_name = full_name.trim();
    email = email.trim().toLowerCase();

    if (!full_name || !email) {
        throw new Error('Name and email cannot be empty.');
    }

    if (password.length < 8) {
        throw new Error('Password must contain at least 8 characters.');
    }

    const existingUser = await userRepository.findByEmail(email);

    if (existingUser) {
        throw new Error('Email is already registered.');
    }

    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await userRepository.createUser({
        full_name,
        email,
        password_hash
    });

    const token = generateToken(user);

    return {
        user: sanitizeUser(user),
        token
    };
}

// LOGIN
async function login({ email, password }) {

    if (!email || !password) {
        throw new Error('Email and password are required.');
    }

    email = email.trim().toLowerCase();

    const user = await userRepository.findByEmail(email);

    if (!user) {
        throw new Error('Invalid email or password.');
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!isPasswordValid) {
        throw new Error('Invalid email or password.');
    }

    const token = generateToken(user);

    return {
        user: sanitizeUser(user),
        token
    };
}

module.exports = {
    register,
    login
};
