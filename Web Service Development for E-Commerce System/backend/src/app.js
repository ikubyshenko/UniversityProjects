import express from 'express';
import cors from 'cors';
import pool from './config/database.js';

const app = express();

app.use(cors());
app.use(express.json());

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

export default app;