# Exercise 2 Docs

# Database Plan
| RELATIONSHIPS | TYPE                          |
| ------------- | ----                          |
| CUSTOMERS     | 1 -> M                        |
| ORDERS        | 1 -> M                        |
| ORDER_ITEMS   | M -> 1                        |
| PRODUCTS      | NONE                          |
| EMPLOYEES     | 1 -> M "USING -> EMPLOYEE_ID" |

# Proecting Database 

| Table       | Main rows |
| ----------- | --------- |
| customers   | id, first_name, last_name, email, phone                        |
| employees   | id, first_name, last_name, email, password, role               |
| products    | id, name, description, price, stock_quantity                   |
| orders      | id, customer_id, employee_id, total_amount, status, created_at |
| order_items | id, order_id, product_id, quantity, unit_price                 |

Why is the `order_items` table needed? Because a single order can contain multiple items, and a single item can appear in different orders.

Additionally, the `unit_price` field will store the item's price at the time of purchase. If the item's price changes in the catalog, the old orders will remain accurate.

# Customers API
| METHOD    | ENDPOINT | USAGE |
| ------    | -------- | ----- |
| POST      | /api/customers        | Create customer      |
| GET       | /api/customers        | Get all custimers    |
| GET       | /api/customers/:id    | Get customer         |
| PUT       | /api/customers/:id    | Update customer      |
| DELETE    | /api/customers/:id    | Delete customer      |



