# UML Deployment Diagram

This diagram represents how the EcommerceSystem application is deployed and how its components communicate.

```mermaid
flowchart TB
    subgraph Client["Client Computer"]
        Browser["Web Browser"]
        Frontend["HTML / CSS / JavaScript"]
        Browser --> Frontend
    end

    subgraph Server["Application Server"]
        subgraph Runtime["Node.js Runtime"]
            Express["Express.js"]
            API["REST API"]
            Controllers["Controllers"]
            OrderService["Order Service"]
            PGClient["PostgreSQL Client (pg)"]

            Express --> API
            API --> Controllers
            Controllers --> OrderService
            Controllers --> PGClient
            OrderService --> PGClient
        end
    end

    Database[("PostgreSQL Database<br/>ik_ecommerce_db")]

    Browser -->|"HTTP Requests"| Express
    Express -->|"Static Files"| Frontend
    PGClient -->|"PostgreSQL Connection"| Database
```

## Component Description

1. **Client Computer** – runs the web browser and displays the frontend.
2. **Application Server** – runs the backend application.
3. **Node.js Runtime** – executes the Express.js application.
4. **Express.js** – handles HTTP requests and serves frontend files.
5. **REST API** – provides endpoints for customers, employees, products, and orders.
6. **Controllers** – process incoming requests and communicate with the database.
7. **Order Service** – handles order creation, stock updates, and database transactions.
8. **PostgreSQL Client (pg)** – connects the backend to PostgreSQL.
9. **PostgreSQL Database** – stores customers, employees, products, orders, and order items.
