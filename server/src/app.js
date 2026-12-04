
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const sessionRoutes=require('./routes/session.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const app = express();

// Global middleware
app.use(cors({
    origin: 'http://localhost:4200'
}));

app.use(express.json());

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'RunTrack API is running.'
    });
});

// Unknown endpoint
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found.'
    });
});

module.exports = app;
