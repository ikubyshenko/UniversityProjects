import pool from '../config/database.js';

// GET /api/customers
// Get all customers
export const getAllCustomers = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM customers ORDER BY id'
        );

        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Error getting customers:', error);

        res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// GET /api/customers/:id
// Get customer by ID
export const getCustomerById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid customer ID'
            });
        }

        const result = await pool.query(
            'SELECT * FROM customers WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Customer not found'
            });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Error getting customer:', error);

        res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// POST /api/customers
// Create a new customer
export const createCustomer = async (req, res) => {
    try {
        const { first_name, last_name, email, phone } = req.body;

        if (!first_name || !last_name || !email) {
            return res.status(400).json({
                message: 'First name, last name and email are required'
            });
        }

        const result = await pool.query(
            `INSERT INTO customers (first_name, last_name, email, phone)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [first_name, last_name, email, phone || null]
        );

        res.status(201).json({
            message: 'Customer created successfully',
            customer: result.rows[0]
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Customer with this email already exists'
            });
        }

        console.error('Error creating customer:', error);

        res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// PUT /api/customers/:id
// Update customer
export const updateCustomer = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { first_name, last_name, email, phone } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid customer ID'
            });
        }

        if (!first_name || !last_name || !email) {
            return res.status(400).json({
                message: 'First name, last name and email are required'
            });
        }

        const result = await pool.query(
            `UPDATE customers
             SET first_name = $1,
                 last_name = $2,
                 email = $3,
                 phone = $4,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $5
             RETURNING *`,
            [first_name, last_name, email, phone || null, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Customer not found'
            });
        }

        res.status(200).json({
            message: 'Customer updated successfully',
            customer: result.rows[0]
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Customer with this email already exists'
            });
        }

        console.error('Error updating customer:', error);

        res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// DELETE /api/customers/:id
// Delete customer
export const deleteCustomer = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid customer ID'
            });
        }

        const result = await pool.query(
            'DELETE FROM customers WHERE id = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Customer not found'
            });
        }

        res.status(200).json({
            message: 'Customer deleted successfully',
            customer: result.rows[0]
        });
    } catch (error) {
        if (error.code === '23503') {
            return res.status(409).json({
                message: 'Cannot delete customer because they have existing orders'
            });
        }

        console.error('Error deleting customer:', error);

        res.status(500).json({
            message: 'Internal server error'
        });
    }
};
