import pool from '../config/database.js';

const validRoles = ['ADMIN', 'MANAGER', 'EMPLOYEE'];

// GET /api/employees
// Get all employees
export const getAllEmployees = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM employees ORDER BY id'
        );

        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Error getting employees:', error);

        res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// GET /api/employees/:id
// Get employee by ID
export const getEmployeeById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid employee ID'
            });
        }

        const result = await pool.query(
            'SELECT * FROM employees WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Employee not found'
            });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Error getting employee:', error);

        res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// POST /api/employees
// Create a new employee
export const createEmployee = async (req, res) => {
    try {
        const { first_name, last_name, email, role } = req.body || {};

        if (!first_name || !last_name || !email || !role) {
            return res.status(400).json({
                message: 'First name, last name, email and role are required'
            });
        }

        if (!validRoles.includes(role)) {
            return res.status(400).json({
                message: 'Invalid role. Use ADMIN, MANAGER or EMPLOYEE'
            });
        }

        const result = await pool.query(
            `INSERT INTO employees (first_name, last_name, email, role)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [first_name, last_name, email, role]
        );

        res.status(201).json({
            message: 'Employee created successfully',
            employee: result.rows[0]
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Employee with this email already exists'
            });
        }

        console.error('Error creating employee:', error);

        res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// PUT /api/employees/:id
// Update employee
export const updateEmployee = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { first_name, last_name, email, role } = req.body || {};

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid employee ID'
            });
        }

        if (!first_name || !last_name || !email || !role) {
            return res.status(400).json({
                message: 'First name, last name, email and role are required'
            });
        }

        if (!validRoles.includes(role)) {
            return res.status(400).json({
                message: 'Invalid role. Use ADMIN, MANAGER or EMPLOYEE'
            });
        }

        const result = await pool.query(
            `UPDATE employees
             SET first_name = $1,
                 last_name = $2,
                 email = $3,
                 role = $4,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $5
             RETURNING *`,
            [first_name, last_name, email, role, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Employee not found'
            });
        }

        res.status(200).json({
            message: 'Employee updated successfully',
            employee: result.rows[0]
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Employee with this email already exists'
            });
        }

        console.error('Error updating employee:', error);

        res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// DELETE /api/employees/:id
// Delete employee
export const deleteEmployee = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid employee ID'
            });
        }

        const result = await pool.query(
            'DELETE FROM employees WHERE id = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Employee not found'
            });
        }

        res.status(200).json({
            message: 'Employee deleted successfully',
            employee: result.rows[0]
        });
    } catch (error) {
        console.error('Error deleting employee:', error);

        res.status(500).json({
            message: 'Internal server error'
        });
    }
};