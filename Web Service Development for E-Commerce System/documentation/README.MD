# Exercise 2 Docs

Requiered npm modules : express / cors / dotenv / pg

# Database Plan
| RELATIONSHIPS | TYPE                          |
| ------------- | ----                          |
| CUSTOMERS     | 1 -> M                        |
| ORDERS        | 1 -> M                        |
| ORDER_ITEMS   | M -> 1                        |
| PRODUCTS      | NONE                          |
| EMPLOYEES     | 1 -> M "USING -> EMPLOYEE_ID" |

`ON DELETE RESTRICT` - A customer cannot be deleted if they have orders.

`ON DELETE SET NULL` - When an employee is deleted, their ID in the order becomes NULL, but the order itself is retained.

`ON DELETE CASCADE` - When an order is deleted, its line items are automatically deleted.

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
| PUT       | /api/customers/:id    | Edit customer        |
| DELETE    | /api/customers/:id    | Delete customer      |


# Employees API
| METHOD    | ENDPOINT | USAGE |
| ------    | -------- | ----- |
|POST       | /api/employees       | Create employee    |
|GET        | /api/employees       | Get all employees  |
|GET        | /api/employees/:id   | Get employee       |
|PUT        | /api/employees/:id   | Edit employee      |
|DELETE     | /api/employees/:id   | Delete employee    |

Roles : `ADMIN` `MANAGER` `EMPLOYEE`

# Products API
| METHOD    | ENDPOINT | USAGE |
| ------    | -------- | ----- |
|POST       | /api/products             | Create product    |
|GET        | /api/products             | Get all products  |
|GET        | /api/products/:id         | Get product       |
|PUT        | /api/products/:id         | Edit product      |
|PATCH      | /api/products/:id/stock   | Update stock      |
|DELETE     | /api/employees/:id        | Delete product    |

# Orders API
| METHOD    | ENDPOINT | USAGE |
| ------    | -------- | ----- |
|POST       | /api/orders               | Create order              |
|GET        | /api/orders               | Get all orders            |
|GET        | /api/orders/:id           | Info about order          |
|GET        | /api/orders/:id/items     | Info about items in order |
|PATCH      | /api/orders/:id/status    | Edit order status         |

# JSON Samples how add some JSON's
Create customer
``` JSON {
  "first_name": "Ilya",
  "last_name": "Kubyshenko",
  "email": "ilyakubyshenko@gmail.com",
  "phone": "+77001234567"
}
```
Create employee
```JSON {
    "first_name": "Alex",
    "last_name": "Smith",
    "email": "alex@example.com",
    "role": "ADMIN"
}
```
Create product
```JSON {
    "name": "Gaming Laptop",
    "description": "Gaming laptop with 16GB RAM and 1TB SSD",
    "price": 850000,
    "stock_quantity": 10
}
```

Create order 
``` Json {
  "customerId": 1,
  "employeeId": 2,
  "items": [
    {
      "productId": 1,
      "quantity": 2
    },
    {
      "productId": 3,
      "quantity": 1
    }
  ]
}
```

# HTTP Status codes

|Code	| Answer	| Meaning          |
|-------|-----------|------------------|
|200	|OK                    | getting or changing |
|201	|Created               | Creating an record |
|204	|No Content	           | Successful deletion |
|400	|Bad Request	       | Incorrect data |
|404	|Not Found	           | Record not found |
|409	|Conflict	           | Data conflict or product shortage |
|500	|Internal Server Error | Server error |