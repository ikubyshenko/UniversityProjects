
# Entity Relationship Diagram

This diagram represents the database structure of the EcommerceSystem project.

```mermaid
erDiagram
    CUSTOMERS {
        int id PK
        varchar first_name
        varchar last_name
        varchar email UK
        varchar phone
        timestamp created_at
        timestamp updated_at
    }

    EMPLOYEES {
        int id PK
        varchar first_name
        varchar last_name
        varchar email UK
        employee_role role
        timestamp created_at
        timestamp updated_at
    }

    PRODUCTS {
        int id PK
        varchar name
        text description
        decimal price
        int stock_quantity
        timestamp created_at
        timestamp updated_at
    }

    ORDERS {
        int id PK
        int customer_id FK
        int employee_id FK
        decimal total_amount
        order_status status
        timestamp created_at
        timestamp updated_at
    }

    ORDER_ITEMS {
        int id PK
        int order_id FK
        int product_id FK
        int quantity
        decimal unit_price
    }

    CUSTOMERS ||--o{ ORDERS : places
    EMPLOYEES o|--o{ ORDERS : handles
    ORDERS ||--o{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : included_in
```

## Database Relationships

1. **Customers and Orders:** One customer can place multiple orders. Each order belongs to one customer.
2. **Employees and Orders:** One employee can handle multiple orders. An order may have no assigned employee.
3. **Orders and Order Items:** One order can contain multiple items. Each order item belongs to one order.
4. **Products and Order Items:** One product can appear in multiple order items. Each order item references one product.

## Database Constraints

- Primary keys uniquely identify records.
- Customer and employee emails must be unique.
- Product prices cannot be negative.
- Product stock quantities cannot be negative.
- Order item quantities must be greater than zero.
- Customers and products referenced by orders cannot be deleted.
- Deleting an order automatically deletes its order items.
- Deleting an employee sets the corresponding `employee_id` in orders to NULL.
