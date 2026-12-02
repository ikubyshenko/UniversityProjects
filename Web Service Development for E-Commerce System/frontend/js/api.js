
const API_URL = '/api';

async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        },
        ...options
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
    }

    return data;
}

const api = {
    // Customers
    getCustomers: () => apiRequest('/customers'),
    getCustomer: (id) => apiRequest(`/customers/${id}`),
    createCustomer: (data) => apiRequest('/customers', {
        method: 'POST',
        body: JSON.stringify(data)
    }),
    updateCustomer: (id, data) => apiRequest(`/customers/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    }),
    deleteCustomer: (id) => apiRequest(`/customers/${id}`, {
        method: 'DELETE'
    }),

    // Employees
    getEmployees: () => apiRequest('/employees'),
    getEmployee: (id) => apiRequest(`/employees/${id}`),
    createEmployee: (data) => apiRequest('/employees', {
        method: 'POST',
        body: JSON.stringify(data)
    }),
    updateEmployee: (id, data) => apiRequest(`/employees/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    }),
    deleteEmployee: (id) => apiRequest(`/employees/${id}`, {
        method: 'DELETE'
    }),

    // Products
    getProducts: () => apiRequest('/products'),
    getProduct: (id) => apiRequest(`/products/${id}`),
    createProduct: (data) => apiRequest('/products', {
        method: 'POST',
        body: JSON.stringify(data)
    }),
    updateProduct: (id, data) => apiRequest(`/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    }),
    deleteProduct: (id) => apiRequest(`/products/${id}`, {
        method: 'DELETE'
    }), 

    // Orders
    getOrders: () => apiRequest('/orders'),
    getOrder: (id) => apiRequest(`/orders/${id}`),
    createOrder: (data) => apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify(data)
    }),
    updateOrder: (id, data) => apiRequest(`/orders/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    }),
    deleteOrder: (id) => apiRequest(`/orders/${id}`, {
        method: 'DELETE'
    })
};
