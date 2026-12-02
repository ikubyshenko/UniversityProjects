
import pool from '../config/database.js';

// GET /api/products
// Get all products
export const getAllProducts = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM products ORDER BY id'
        );

        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Error getting products:', error);

        res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// GET /api/products/:id
// Get product by ID
export const getProductById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid product ID'
            });
        }

        const result = await pool.query(
            'SELECT * FROM products WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error('Error getting product:', error);

        res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// POST /api/products
// Create a new product
export const createProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            stock_quantity
        } = req.body || {};

        if (!name || price === undefined || stock_quantity === undefined) {
            return res.status(400).json({
                message: 'Name, price and stock quantity are required'
            });
        }

        if (!Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                message: 'Price must be a valid non-negative number'
            });
        }

        if (!Number.isInteger(Number(stock_quantity)) || Number(stock_quantity) < 0) {
            return res.status(400).json({
                message: 'Stock quantity must be a non-negative integer'
            });
        }

        const result = await pool.query(
            `INSERT INTO products (name, description, price, stock_quantity)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [name, description || null, price, stock_quantity]
        );

        res.status(201).json({
            message: 'Product created successfully',
            product: result.rows[0]
        });
    } catch (error) {
        console.error('Error creating product:', error);

        res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// PUT /api/products/:id
// Update product
export const updateProduct = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const {
            name,
            description,
            price,
            stock_quantity
        } = req.body || {};

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid product ID'
            });
        }

        if (!name || price === undefined || stock_quantity === undefined) {
            return res.status(400).json({
                message: 'Name, price and stock quantity are required'
            });
        }

        if (!Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                message: 'Price must be a valid non-negative number'
            });
        }

        if (!Number.isInteger(Number(stock_quantity)) || Number(stock_quantity) < 0) {
            return res.status(400).json({
                message: 'Stock quantity must be a non-negative integer'
            });
        }

        const result = await pool.query(
            `UPDATE products
             SET name = $1,
                 description = $2,
                 price = $3,
                 stock_quantity = $4,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $5
             RETURNING *`,
            [name, description || null, price, stock_quantity, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.status(200).json({
            message: 'Product updated successfully',
            product: result.rows[0]
        });
    } catch (error) {
        console.error('Error updating product:', error);

        res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// DELETE /api/products/:id
// Delete product
export const deleteProduct = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid product ID'
            });
        }

        const result = await pool.query(
            'DELETE FROM products WHERE id = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.status(200).json({
            message: 'Product deleted successfully',
            product: result.rows[0]
        });
    } catch (error) {
        if (error.code === '23503') {
            return res.status(409).json({
                message: 'Cannot delete product because it is used in existing orders'
            });
        }

        console.error('Error deleting product:', error);

        res.status(500).json({
            message: 'Internal server error'
        });
    }
};
