
let editingEmployeeId = null;

// Load employees
async function loadEmployees() {
    const table = document.getElementById('employeesTable');

    try {
        const response = await api.getEmployees();

        const employees = Array.isArray(response)
            ? response
            : response.employees || [];

        document.getElementById('employeeTotal').textContent =
            `${employees.length} employees`;

        if (employees.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-state">
                        No employees found
                    </td>
                </tr>
            `;
            return;
        }

        table.innerHTML = employees.map(employee => `
            <tr>
                <td>${employee.id}</td>
                <td>${escapeHTML(employee.first_name)}</td>
                <td>${escapeHTML(employee.last_name)}</td>
                <td>${escapeHTML(employee.email)}</td>
                <td>${escapeHTML(employee.role)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-small btn-edit"
                            onclick="editEmployee(${employee.id})">
                            Edit
                        </button>

                        <button class="btn-small btn-delete"
                            onclick="deleteEmployee(${employee.id})">
                            Delete
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

    } catch (error) {
        console.error('Employees loading error:', error);

        table.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    Failed to load employees
                </td>
            </tr>
        `;
    }
}

// Add or update employee
document.getElementById('employeeForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const employeeData = {
        first_name: document.getElementById('firstName').value.trim(),
        last_name: document.getElementById('lastName').value.trim(),
        email: document.getElementById('email').value.trim(),
        role: document.getElementById('role').value
    };

    try {
        if (editingEmployeeId) {
            await api.updateEmployee(editingEmployeeId, employeeData);
            showMessage('Employee updated successfully', 'success');
        } else {
            await api.createEmployee(employeeData);
            showMessage('Employee added successfully', 'success');
        }

        resetForm();
        loadEmployees();

    } catch (error) {
        showMessage(error.message || 'Something went wrong', 'error');
    }
});

// Edit employee
async function editEmployee(id) {
    try {
        const response = await api.getEmployee(id);
        const employee = response.employee || response;

        editingEmployeeId = id;

        document.getElementById('firstName').value = employee.first_name || '';
        document.getElementById('lastName').value = employee.last_name || '';
        document.getElementById('email').value = employee.email || '';
        document.getElementById('role').value = employee.role || 'EMPLOYEE';

        document.getElementById('formTitle').textContent = 'Edit Employee';
        document.getElementById('submitButton').textContent = 'Update Employee';
        document.getElementById('cancelButton').hidden = false;

        document.getElementById('firstName').focus();

    } catch (error) {
        showMessage(error.message || 'Failed to load employee', 'error');
    }
}

// Delete employee
async function deleteEmployee(id) {
    const confirmed = confirm('Are you sure you want to delete this employee?');

    if (!confirmed) {
        return;
    }

    try {
        await api.deleteEmployee(id);

        if (editingEmployeeId === id) {
            resetForm();
        }

        showMessage('Employee deleted successfully', 'success');
        loadEmployees();

    } catch (error) {
        showMessage(error.message || 'Failed to delete employee', 'error');
    }
}

// Reset form
function resetForm() {
    editingEmployeeId = null;

    document.getElementById('employeeForm').reset();
    document.getElementById('formTitle').textContent = 'Add Employee';
    document.getElementById('submitButton').textContent = 'Add Employee';
    document.getElementById('cancelButton').hidden = true;
}

// Cancel editing
document.getElementById('cancelButton').addEventListener('click', resetForm);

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
loadEmployees();
