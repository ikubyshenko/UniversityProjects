
let customers = [];
let employees = [];
let products = [];

// Get array from API response
function getArray(response, key) {
    return Array.isArray(response) ? response : response[key] || [];
}

// Load initial data
async function loadInitialData() {
    try {
        const [customersData, employeesData, productsData] = await Promise.all([
            api.getCustomers(),
            api.getEmployees(),
            api.getProducts()
        ]);

        customers = getArray(customersData, 'customers');
        employees = getArray(employeesData, 'employees');
        products = getArray(productsData, 'products');

        loadSelectOptions();
        addProductOptions(document.querySelector('.item-product'));

        await loadOrders();

    } catch (error) {
        console.error('Initial data loading error:', error);
        showMessage('Failed to load form data', 'error');
    }
}

// Fill customer and employee selects
function loadSelectOptions() {
    const customerSelect = document.getElementById('customer');
    const employeeSelect = document.getElementById('employee');

    customerSelect.innerHTML = `
        <option value="">Select customer</option>
        ${customers.map(customer => `
            <option value="${customer.id}">
                ${escapeHTML(customer.first_name)} ${escapeHTML(customer.last_name)}
            </option>
        `).join('')}
    `;

    employeeSelect.innerHTML = `
        <option value="">No employee assigned</option>
        ${employees.map(employee => `
            <option value="${employee.id}">
                ${escapeHTML(employee.first_name)} ${escapeHTML(employee.last_name)}
            </option>
        `).join('')}
    `;
}

// Fill product select
function addProductOptions(select) {
    select.innerHTML = `
        <option value="">Select product</option>
        ${products.map(product => `
            <option value="${product.id}" data-stock="${product.stock_quantity}">
                ${escapeHTML(product.name)} - ${Number(product.price).toLocaleString('en-US')} ₸
                (Stock: ${product.stock_quantity})
            </option>
        `).join('')}
    `;
}

// Load orders
async function loadOrders() {
    const table = document.getElementById('ordersTable');

    try {
        const response = await api.getOrders();
        const orders = getArray(response, 'orders');

        document.getElementById('orderTotal').textContent =
            `${orders.length} orders`;

        if (orders.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-state">
                        No orders found
                    </td>
                </tr>
            `;
            return;
        }

        table.innerHTML = orders.map(order => `
            <tr>
                <td>#${order.id}</td>
                <td>${escapeHTML(order.customer_name || '-')}</td>
                <td>${escapeHTML(order.employee_name || 'Not assigned')}</td>
                <td>${Number(order.total_amount).toLocaleString('en-US')} ₸</td>
                <td>
                    <select class="status-select"
                        onchange="changeOrderStatus(${order.id}, this.value, this)">
                        ${['PENDING', 'PROCESSING', 'COMPLETED', 'CANCELLED']
                            .map(status => `
                                <option value="${status}"
                                    ${order.status === status ? 'selected' : ''}>
                                    ${status}
                                </option>
                            `).join('')}
                    </select>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-small btn-edit"
                            onclick="viewOrder(${order.id})">
                            View
                        </button>

                        <button class="btn-small btn-delete"
                            onclick="deleteOrder(${order.id})">
                            Delete
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

    } catch (error) {
        console.error('Orders loading error:', error);

        table.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    Failed to load orders
                </td>
            </tr>
        `;
    }
}

// Add another product row
document.getElementById('addItemButton').addEventListener('click', () => {
    const container = document.getElementById('orderItems');

    const item = document.createElement('div');
    item.className = 'order-item';

    item.innerHTML = `
        <div class="form-group">
            <label>Product</label>
            <select class="item-product" required>
                <option value="">Select product</option>
            </select>
        </div>

        <div class="form-group">
            <label>Quantity</label>
            <input type="number" class="item-quantity"
                min="1" value="1" required>
        </div>

        <button type="button" class="btn btn-delete remove-item">
            Remove
        </button>
    `;

    container.appendChild(item);

    addProductOptions(item.querySelector('.item-product'));
});

// Remove product row
document.getElementById('orderItems').addEventListener('click', (event) => {
    if (event.target.classList.contains('remove-item')) {
        event.target.closest('.order-item').remove();
    }
});

// Create order
document.getElementById('orderForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const customer_id = Number(document.getElementById('customer').value);
    const employeeValue = document.getElementById('employee').value;
    const employee_id = employeeValue ? Number(employeeValue) : null;

    const itemRows = document.querySelectorAll('.order-item');

    const items = Array.from(itemRows).map(row => ({
        product_id: Number(row.querySelector('.item-product').value),
        quantity: Number(row.querySelector('.item-quantity').value)
    }));

    if (!customer_id) {
        showMessage('Please select a customer', 'error');
        return;
    }

    if (items.some(item => !item.product_id || !Number.isInteger(item.quantity) || item.quantity < 1)) {
        showMessage('Please select products and enter valid quantities', 'error');
        return;
    }

    const productIds = items.map(item => item.product_id);

    if (new Set(productIds).size !== productIds.length) {
        showMessage('A product cannot be added more than once', 'error');
        return;
    }

    try {
        await api.createOrder({
            customer_id,
            employee_id,
            items
        });

        showMessage('Order created successfully', 'success');

        event.target.reset();

        document.getElementById('orderItems').innerHTML = `
            <div class="order-item">
                <div class="form-group">
                    <label>Product</label>
                    <select class="item-product" required>
                        <option value="">Select product</option>
                    </select>
                </div>

                <div class="form-group">
                    <label>Quantity</label>
                    <input type="number" class="item-quantity"
                        min="1" value="1" required>
                </div>

                <button type="button" class="btn btn-delete remove-item" hidden>
                    Remove
                </button>
            </div>
        `;

        addProductOptions(document.querySelector('.item-product'));

        // Refresh products because stock quantities have changed
        const productsData = await api.getProducts();
        products = getArray(productsData, 'products');

        addProductOptions(document.querySelector('.item-product'));

        await loadOrders();

    } catch (error) {
        showMessage(error.message || 'Failed to create order', 'error');
    }
});

// View order details
async function viewOrder(id) {
    try {
        const response = await api.getOrder(id);
        const order = response.order || response;

        const items = order.items || [];

        const itemDetails = items.map(item =>
            `${item.product_name || item.name || `Product #${item.product_id}`} - ` +
            `Quantity: ${item.quantity}, Price: ${Number(item.unit_price).toLocaleString('en-US')} ₸`
        ).join('\n');

        alert(
            `Order #${order.id}\n\n` +
            `Customer: ${order.customer_name || order.customer_id}\n` +
            `Employee: ${order.employee_name || 'Not assigned'}\n` +
            `Status: ${order.status}\n` +
            `Total: ${Number(order.total_amount).toLocaleString('en-US')} ₸\n\n` +
            `Products:\n${itemDetails || 'No items found'}`
        );

    } catch (error) {
        showMessage(error.message || 'Failed to load order', 'error');
    }
}

// Update order status
async function changeOrderStatus(id, status, select) {
    try {
        await api.updateOrder(id, { status });

        showMessage('Order status updated successfully', 'success');

    } catch (error) {
        showMessage(error.message || 'Failed to update order status', 'error');
        await loadOrders();
    }
}

// Delete order
async function deleteOrder(id) {
    const confirmed = confirm(
        'Are you sure you want to delete this order? Product stock will be restored.'
    );

    if (!confirmed) {
        return;
    }

    try {
        await api.deleteOrder(id);

        showMessage('Order deleted successfully', 'success');

        // Refresh product data because stock was restored
        const productsData = await api.getProducts();
        products = getArray(productsData, 'products');

        await loadOrders();

    } catch (error) {
        showMessage(error.message || 'Failed to delete order', 'error');
    }
}

// Show message
function showMessage(message, type) {
    const element = document.getElementById('message');

    element.textContent = message;
    element.className = `message ${type}`;

    setTimeout(() => {
        element.className = 'message';
        element.textContent = '';
    }, 4000);
}

// Escape HTML
function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

// Initial loading
loadInitialData();
