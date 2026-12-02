
let editingCustomerId = null;

// Load customers from API
async function loadCustomers() {
    const table = document.getElementById('customersTable');

    try {
        const response = await api.getCustomers();
        const customers = Array.isArray(response)
            ? response
            : response.customers || [];

        document.getElementById('customerTotal').textContent =
            `${customers.length} customers`;

        if (customers.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-state">
                        No customers found
                    </td>
                </tr>
            `;
            return;
        }

        table.innerHTML = customers.map(customer => `
            <tr>
                <td>${customer.id}</td>
                <td>${escapeHTML(customer.first_name)}</td>
                <td>${escapeHTML(customer.last_name)}</td>
                <td>${escapeHTML(customer.email)}</td>
                <td>${escapeHTML(customer.phone || '-')}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-small btn-edit"
                            onclick="editCustomer(${customer.id})">
                            Edit
                        </button>

                        <button class="btn-small btn-delete"
                            onclick="deleteCustomer(${customer.id})">
                            Delete
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

    } catch (error) {
        console.error('Customers loading error:', error);

        table.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    Failed to load customers
                </td>
            </tr>
        `;
    }
}

// Add or update customer
document.getElementById('customerForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const customerData = {
        first_name: document.getElementById('firstName').value.trim(),
        last_name: document.getElementById('lastName').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim()
    };

    try {
        if (editingCustomerId) {
            await api.updateCustomer(editingCustomerId, customerData);
            showMessage('Customer updated successfully', 'success');
        } else {
            await api.createCustomer(customerData);
            showMessage('Customer added successfully', 'success');
        }

        resetForm();
        loadCustomers();

    } catch (error) {
        showMessage(error.message || 'Something went wrong', 'error');
    }
});

// Edit customer
async function editCustomer(id) {
    try {
        const response = await api.getCustomer(id);
        const customer = response.customer || response;

        editingCustomerId = id;

        document.getElementById('firstName').value = customer.first_name || '';
        document.getElementById('lastName').value = customer.last_name || '';
        document.getElementById('email').value = customer.email || '';
        document.getElementById('phone').value = customer.phone || '';

        document.getElementById('formTitle').textContent = 'Edit Customer';
        document.getElementById('submitButton').textContent = 'Update Customer';
        document.getElementById('cancelButton').hidden = false;

        document.getElementById('firstName').focus();

    } catch (error) {
        showMessage(error.message || 'Failed to load customer', 'error');
    }
}

// Delete customer
async function deleteCustomer(id) {
    const confirmed = confirm('Are you sure you want to delete this customer?');

    if (!confirmed) {
        return;
    }

    try {
        await api.deleteCustomer(id);

        if (editingCustomerId === id) {
            resetForm();
        }

        showMessage('Customer deleted successfully', 'success');
        loadCustomers();

    } catch (error) {
        showMessage(error.message || 'Failed to delete customer', 'error');
    }
}

// Reset form
function resetForm() {
    editingCustomerId = null;

    document.getElementById('customerForm').reset();
    document.getElementById('formTitle').textContent = 'Add Customer';
    document.getElementById('submitButton').textContent = 'Add Customer';
    document.getElementById('cancelButton').hidden = true;
}

// Cancel editing
document.getElementById('cancelButton').addEventListener('click', resetForm);

// Show notification
function showMessage(message, type) {
    const element = document.getElementById('message');

    element.textContent = message;
    element.className = `message ${type}`;

    setTimeout(() => {
        element.className = 'message';
        element.textContent = '';
    }, 4000);
}

// Prevent HTML injection in table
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
loadCustomers();
