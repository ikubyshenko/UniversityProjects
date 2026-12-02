
import pool from '../config/database.js';
import { createOrder } from '../services/orderService.js';

// GET /api/orders
// Get all orders
export const getAllOrders = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                o.id,
                o.customer_id,
                c.first_name || ' ' || c.last_name AS customer_name,
                o.employee_id,
                CASE
                    WHEN e.id IS NOT NULL
                    THEN e.first_name || ' ' || e.last_name
                    ELSE NULL
                END AS employee_name,
                o.total_amount,
                o.status,
                o.created_at,
                o.updated_at
             FROM orders o
             JOIN customers c ON o.customer_id = c.id
             LEFT JOIN employees e ON o.employee_id = e.id
             ORDER BY o.id`
        );

        res.status(200).json({
            count: result.rows.length,
            orders: result.rows
        });

    } catch (error) {
        console.error('Get orders error:', error);

        res.status(500).json({
            message: 'Failed to retrieve orders'
        });
    }
};

// GET /api/orders/:id
// Get one order with its products
export const getOrderById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid order ID'
            });
        }

        const orderResult = await pool.query(
            `SELECT
                o.id,
                o.customer_id,
                c.first_name || ' ' || c.last_name AS customer_name,
                o.employee_id,
                CASE
                    WHEN e.id IS NOT NULL
                    THEN e.first_name || ' ' || e.last_name
                    ELSE NULL
                END AS employee_name,
                o.total_amount,
                o.status,
                o.created_at,
                o.updated_at
             FROM orders o
             JOIN customers c ON o.customer_id = c.id
             LEFT JOIN employees e ON o.employee_id = e.id
             WHERE o.id = $1`,
            [id]
        );

        if (orderResult.rows.length === 0) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        const itemsResult = await pool.query(
            `SELECT
                oi.id,
                oi.product_id,
                p.name AS product_name,
                oi.quantity,
                oi.unit_price,
                (oi.quantity * oi.unit_price) AS subtotal
             FROM order_items oi
             JOIN products p ON oi.product_id = p.id
             WHERE oi.order_id = $1
             ORDER BY oi.id`,
            [id]
        );

        res.status(200).json({
            ...orderResult.rows[0],
            items: itemsResult.rows
        });

    } catch (error) {
        console.error('Get order error:', error);

        res.status(500).json({
            message: 'Failed to retrieve order'
        });
    }
};

// POST /api/orders
// Create a new order
export const addOrder = async (req, res) => {
    try {
        console.log('Request body:', req.body);

        const {
            customer_id,
            employee_id,
            items
        } = req.body || {};

        console.log('Extracted customer_id:', customer_id);
        console.log('Extracted employee_id:', employee_id);
        console.log('Extracted items:', items);

        const order = await createOrder({
            customer_id,
            employee_id,
            items
        });

        res.status(201).json({
            message: 'Order created successfully',
            order
        });

    } catch (error) {
        console.error('Create order error:', error);

        res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : 'Failed to create order'
        });
    }
};

// PUT /api/orders/:id
// Update order status
export const updateOrderStatus = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { status } = req.body || {};

        const validStatuses = [
            'PENDING',
            'PROCESSING',
            'COMPLETED',
            'CANCELLED'
        ];

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid order ID'
            });
        }

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid order status',
                validStatuses
            });
        }

        const result = await pool.query(
            `UPDATE orders
             SET status = $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2
             RETURNING *`,
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        res.status(200).json({
            message: 'Order status updated successfully',
            order: result.rows[0]
        });

    } catch (error) {
        console.error('Update order error:', error);

        res.status(500).json({
            message: 'Failed to update order'
        });
    }
};

// DELETE /api/orders/:id
// Delete an order and restore product stock
export const deleteOrder = async (req, res) => {
    const client = await pool.connect();

    let transactionStarted = false;

    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid order ID'
            });
        }

        await client.query('BEGIN');
        transactionStarted = true;

        const orderResult = await client.query(
            'SELECT id FROM orders WHERE id = $1 FOR UPDATE',
            [id]
        );

        if (orderResult.rows.length === 0) {
            await client.query('ROLLBACK');
            transactionStarted = false;

            return res.status(404).json({
                message: 'Order not found'
            });
        }

        // Restore product stock
        const itemsResult = await client.query(
            `SELECT product_id, quantity
             FROM order_items
             WHERE order_id = $1`,
            [id]
        );

        for (const item of itemsResult.rows) {
            await client.query(
                `UPDATE products
                 SET stock_quantity = stock_quantity + $1,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE id = $2`,
                [item.quantity, item.product_id]
            );
        }

        // Delete order
        await client.query(
            'DELETE FROM orders WHERE id = $1',
            [id]
        );

        await client.query('COMMIT');
        transactionStarted = false;

        res.status(200).json({
            message: 'Order deleted successfully'
        });

    } catch (error) {
        if (transactionStarted) {
            await client.query('ROLLBACK');
        }

        console.error('Delete order error:', error);

        res.status(500).json({
            message: 'Failed to delete order'
        });

    } finally {
        client.release();
    }
};
