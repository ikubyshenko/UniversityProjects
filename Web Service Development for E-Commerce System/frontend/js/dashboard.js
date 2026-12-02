
async function loadDashboard() {
    try {
        const [
            customersData,
            employeesData,
            productsData,
            ordersData
        ] = await Promise.all([
            api.getCustomers(),
            api.getEmployees(),
            api.getProducts(),
            api.getOrders()
        ]);

        // Update statistics
        document.getElementById('customerCount').textContent =
            customersData.count ?? customersData.customers?.length ?? 0;

        document.getElementById('employeeCount').textContent =
            employeesData.count ?? employeesData.employees?.length ?? 0;

        document.getElementById('productCount').textContent =
            productsData.count ?? productsData.products?.length ?? 0;

        document.getElementById('orderCount').textContent =
            ordersData.count ?? ordersData.orders?.length ?? 0;

        // Display recent orders
        const orders = ordersData.orders || [];
        const recentOrders = orders.slice(-5).reverse();

        const tableBody = document.getElementById('recentOrders');

        if (recentOrders.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-state">
                        No orders found
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = recentOrders.map(order => `
            <tr>
                <td>#${order.id}</td>
                <td>${escapeHTML(order.customer_name)}</td>
                <td>${escapeHTML(order.employee_name || 'Not assigned')}</td>
                <td>${Number(order.total_amount).toLocaleString('en-US')} ₸</td>
                <td>
                    <span class="status status-${order.status.toLowerCase()}">
                        ${escapeHTML(order.status)}
                    </span>
                </td>
            </tr>
        `).join('');

    } catch (error) {
        console.error('Dashboard loading error:', error);

        document.getElementById('recentOrders').innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    Failed to load dashboard data
                </td>
            </tr>
        `;
    }
}

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

loadDashboard();
