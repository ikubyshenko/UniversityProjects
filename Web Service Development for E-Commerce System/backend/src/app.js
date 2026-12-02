import express from 'express';
import cors from 'cors';
import pool from './config/database.js';
import path from 'path';
import customerRoutes from './routes/customerRoutes.js';
import employeeRoutes from './routes/employeeRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import { fileURLToPath } from 'url';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


app.use(cors());
app.use(express.json());
app.use(express.static(path.resolve(__dirname, '../../frontend')));
app.use('/api/employees', employeeRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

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