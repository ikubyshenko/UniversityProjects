import express from 'express';
import cors from 'cors';
import pool from './config/database.js';
import customerRoutes from './routes/customerRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/customers', customerRoutes);

// Main route
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Hello from Ilya Kubyshenko',
        status: 'Running',
        version: '1.0.0'
    });
});

// Health check
app.get('/api/health', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT NOW() AS current_time'
        );

        res.status(200).json({
            status: 'OK',
            database: 'Connected',
            serverTime: result.rows[0].current_time
        });

    } catch (error) {
        res.status(500).json({
            status: 'Error',
            database: 'Disconnected',
            message: 'Database connection failed'
        });
    }
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        message: 'Route not found'
    });
});

// Global error handler
app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);

    res.status(500).json({
        message: 'Internal server error'
    });
});

export default app;