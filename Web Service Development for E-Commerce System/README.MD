# EcommerceSystem — Web Service Development
[![WebStorm](https://img.shields.io/badge/WebStorm-000?logo=webstorm&logoColor=fff)](#)
[![Visual Studio Code](https://custom-icon-badges.demolab.com/badge/Visual%20Studio%20Code-0078d7.svg?logo=visualstudiocode&logoColor=white)](#)
[![Postman](https://img.shields.io/badge/Postman-FF6C37?logo=postman&logoColor=white)](#)
[![GitHub](https://img.shields.io/badge/GitHub-%23121011.svg?logo=github&logoColor=white)](#)
[![Markdown](https://img.shields.io/badge/Markdown-%23000000.svg?logo=markdown&logoColor=white)](#)
[![JSON](https://img.shields.io/badge/JSON-000?logo=json&logoColor=fff)](#)
[![Node.js](https://img.shields.io/badge/Node.js-6DA55F?logo=node.js&logoColor=white)](#)
[![Express.js](https://img.shields.io/badge/Express.js-%23404d59.svg?logo=express&logoColor=%2361DAFB)](#)
[![Postgres](https://img.shields.io/badge/Postgres-%23316192.svg?logo=postgresql&logoColor=white)](#)
[![JavaScript](https://img.shields.io/badge/.ENV-F7DF1E?logo=dotenv&logoColor=000)](#)
[![PGdriver](https://img.shields.io/badge/PG_(Driver)-%23316192.svg?logo=postgresql&logoColor=white)](#)
[![HTML](https://img.shields.io/badge/HTML-%23E34F26.svg?logo=html5&logoColor=white)](#)
[![CSS](https://img.shields.io/badge/CSS-639?logo=css&logoColor=fff)](#)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=000)](#)
[![Mermaid](https://img.shields.io/badge/Mermaid-EE2950?logo=mermaid&logoColor=fff)](#)

A web-based e-commerce management system developed as part of **Assignment 2 — Web Service Development**.

The project provides a REST API and a simple web interface for managing customers, employees, products, and orders. It uses Node.js and Express.js for the backend, PostgreSQL for data storage, and HTML, CSS, and JavaScript for the frontend.

## Project Structure

The project is divided into two main parts:

- **Backend** — handles application logic, REST API requests, and database operations.
- **Frontend** — provides a simple web interface for interacting with the system.

```text
ecommerce-system/
│
├── backend/
│   ├── src/
│   │   ├── config/          # Database connection
│   │   ├── controllers/     # Request handling
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── database/
│   │   └── schema.sql       # Database structure
│   │
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api.js
│   │   ├── dashboard.js
│   │   ├── customers.js
│   │   ├── employees.js
│   │   ├── products.js
│   │   └── orders.js
│   │
│   ├── index.html
│   ├── customers.html
│   ├── employees.html
│   ├── products.html
│   └── orders.html
│
├── documentation/
│   ├── ER-DIAGRAM.MD
│   ├── DEPLOYMENT-DIAGRAM.MD
│   └── README.MD 

└── README.md
```

## Technologies Used

### Backend
- Node.js
- Express.js
- PostgreSQL
- pg
- dotenv
- CORS

### Frontend
- HTML5
- CSS3
- JavaScript

### Development and Testing
- Visual Studio Code
- Postman
- Git and GitHub
- Mermaid diagrams

## Main Features

### Dashboard
- Displays the total number of customers, employees, products, and orders.
- Shows the latest orders.

### Customer Management
- Create new customers.
- View all customers.
- View individual customer information.
- Update customer information.
- Delete customers.

### Employee Management
- Create new employees.
- View all employees.
- View individual employee information.
- Update employee information.
- Delete employees.
- Support for different employee roles: ADMIN, MANAGER, and EMPLOYEE.

### Product Management
- Add new products.
- View all products.
- View individual product information.
- Update product information.
- Delete products.
- Manage product prices and stock quantities.

### Order Management
- Create orders for existing customers.
- Assign employees to orders.
- Add multiple products to one order.
- Automatically calculate order totals.
- Automatically decrease product stock when an order is created.
- View order details.
- Change order status.
- Delete orders and restore product stock.

## Database

The project uses **PostgreSQL** as its relational database management system.

Database name:

`ik_ecommerce_db`

The database contains five main tables:

| Table | Description |
|---|---|
| customers | Stores customer information |
| employees | Stores employee information |
| products | Stores product information |
| orders | Stores order information |
| order_items | Stores products included in each order |

The `order_items` table connects orders and products and stores the quantity and purchase-time price of each product.

## REST API

The backend provides the following REST API endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/customers` | Get all customers |
| GET | `/api/customers/:id` | Get a customer by ID |
| POST | `/api/customers` | Create a customer |
| PUT | `/api/customers/:id` | Update a customer |
| DELETE | `/api/customers/:id` | Delete a customer |
| GET | `/api/employees` | Get all employees |
| GET | `/api/employees/:id` | Get an employee by ID |
| POST | `/api/employees` | Create an employee |
| PUT | `/api/employees/:id` | Update an employee |
| DELETE | `/api/employees/:id` | Delete an employee |
| GET | `/api/products` | Get all products |
| GET | `/api/products/:id` | Get a product by ID |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |
| GET | `/api/orders` | Get all orders |
| GET | `/api/orders/:id` | Get an order with its items |
| POST | `/api/orders` | Create an order |
| PUT | `/api/orders/:id` | Update order status |
| DELETE | `/api/orders/:id` | Delete an order |

## Installation and Setup

### Requirements

Make sure you have installed:

- Node.js
- PostgreSQL
- npm
- Postman (for API testing)

### 1. Clone the Repository

```bash
git clone REP
cd ecommerce-system
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend` folder.

Use the following configuration:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=ik_ecommerce_db
DB_USER=postgres
DB_PASSWORD=PASSWORD_FROM_POSTGRESS
```

Replace `PASSWORD_FROM_POSTGRESS` with your local PostgreSQL password.

### 4. Create the Database

Create a PostgreSQL database named:

```sql
CREATE DATABASE ik_ecommerce_db;
```

Then execute the SQL commands from:

`backend/database/schema.sql`

This will create all required tables, relationships, and constraints.

### 5. Start the Backend

From the `backend` folder, run:

```bash
npm run dev
```

The server will start at:

`http://localhost:3000`

The frontend is served automatically by Express.js, so a separate frontend server is not required.

## Application Access

After starting the backend, open the following address in your browser:

`http://localhost:3000`

Available pages:

| Page | URL |
|---|---|
| Dashboard | `http://localhost:3000/` |
| Customers | `http://localhost:3000/customers.html` |
| Employees | `http://localhost:3000/employees.html` |
| Products | `http://localhost:3000/products.html` |
| Orders | `http://localhost:3000/orders.html` |

## API Testing

The REST API was tested using **Postman**.

Testing includes:

- GET requests for retrieving data.
- POST requests for creating records.
- PUT requests for updating records.
- DELETE requests for removing records.
- Validation of request data.
- Handling of invalid IDs and missing records.
- Database relationship constraints.
- Order creation and automatic stock updates.

The API uses standard HTTP status codes, including:

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request |
| 404 | Resource not found |
| 409 | Conflict with existing data or database constraints |
| 500 | Internal server error |

## Documentation

The `/documentation` folder contains the project's diagrams:

- **ER Diagram** — describes database tables, attributes, and relationships.
- **UML Deployment Diagram** — illustrates the application architecture and communication between components.

Both diagrams are written in Mermaid and can be viewed directly on GitHub.

## Project Information

**Project:** EcommerceSystem - Web Service Development  
**Assignment:** Assignment 2  
**Author:** Ilya Kubyshenko  
**Database:** PostgreSQL  
**Backend:** Node.js + Express.js  
**Frontend:** HTML, CSS, JavaScript

---

*Developed as part of a university ICT assignment 2.*