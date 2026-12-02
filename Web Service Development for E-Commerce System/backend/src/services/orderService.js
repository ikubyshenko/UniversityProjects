import pool from '../config/database.js';

// Create a new order using a PostgreSQL transaction
export const createOrder = async ({ customer_id, employee_id, items }) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Check if customer exists
        const customerResult = await client.query(
            'SELECT id FROM customers WHERE id = $1',
            [customer_id]
);
//console.log('Received customer_id:', customer_id);                //debug part. Uncomment if u wanna use this debugger (in console)
//console.log('Customer ID type:', typeof customer_id);     
//
//const databaseInfo = await client.query(
//    'SELECT current_database(), current_user'
//);
//
//console.log('Database:', databaseInfo.rows[0]);
//
//const customerResult = await client.query(
//    'SELECT id FROM customers WHERE id = $1',
//    [customer_id]
//);

//console.log('Customer search result:', customerResult.rows);

        if (customerResult.rows.length === 0) {
            const error = new Error('Customer not found');
            error.statusCode = 404;
            throw error;
        }

        // Check if employee exists, if employee_id was provided
        if (employee_id !== null && employee_id !== undefined) {
            const employeeResult = await client.query(
                'SELECT id FROM employees WHERE id = $1',
                [employee_id]
            );

            if (employeeResult.rows.length === 0) {
                const error = new Error('Employee not found');
                error.statusCode = 404;
                throw error;
            }
        }

        // Prevent duplicate products in one order
        const productIds = items.map(item => item.product_id);

        if (new Set(productIds).size !== productIds.length) {
            const error = new Error('Duplicate products are not allowed');
            error.statusCode = 400;
            throw error;
        }

        // Create the order
        const orderResult = await client.query(
            `INSERT INTO orders (customer_id, employee_id)
             VALUES ($1, $2)
             RETURNING *`,
            [customer_id, employee_id || null]
        );

        const order = orderResult.rows[0];

        // Add products to the order
        for (const item of items) {
            const { product_id, quantity } = item;

            // Lock product row and check its stock
            const productResult = await client.query(
                `SELECT id, price, stock_quantity
                 FROM products
                 WHERE id = $1
                 FOR UPDATE`,
                [product_id]
            );

            if (productResult.rows.length === 0) {
                const error = new Error(`Product with ID ${product_id} not found`);
                error.statusCode = 404;
                throw error;
            }

            const product = productResult.rows[0];

            if (product.stock_quantity < quantity) {
                const error = new Error(
                    `Not enough stock for product ID ${product_id}`
                );
                error.statusCode = 409;
                throw error;
            }

            // Save the product price at the time of purchase
            await client.query(
                `INSERT INTO order_items
                 (order_id, product_id, quantity, unit_price)
                 VALUES ($1, $2, $3, $4)`,
                [order.id, product_id, quantity, product.price]
            );

            // Decrease product stock
            await client.query(
                `UPDATE products
                 SET stock_quantity = stock_quantity - $1,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE id = $2`,
                [quantity, product_id]
            );
        }

        // Calculate the total amount using PostgreSQL NUMERIC
        const totalResult = await client.query(
            `UPDATE orders
             SET total_amount = (
                 SELECT COALESCE(SUM(quantity * unit_price), 0)
                 FROM order_items
                 WHERE order_id = $1
             ),
             updated_at = CURRENT_TIMESTAMP
             WHERE id = $1
             RETURNING *`,
            [order.id]
        );

        // Get order items for the response
        const itemsResult = await client.query(
            `SELECT
                oi.product_id,
                p.name AS product_name,
                oi.quantity,
                oi.unit_price,
                (oi.quantity * oi.unit_price) AS subtotal
             FROM order_items oi
             JOIN products p ON p.id = oi.product_id
             WHERE oi.order_id = $1
             ORDER BY oi.id`,
            [order.id]
        );

        await client.query('COMMIT');

        return {
            ...totalResult.rows[0],
            items: itemsResult.rows
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};