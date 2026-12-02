
let editingProductId = null;

// Load products
async function loadProducts() {
    const table = document.getElementById('productsTable');

    try {
        const response = await api.getProducts();

        const products = Array.isArray(response)
            ? response
            : response.products || [];

        document.getElementById('productTotal').textContent =
            `${products.length} products`;

        if (products.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-state">
                        No products found
                    </td>
                </tr>
            `;
            return;
        }

        table.innerHTML = products.map(product => `
            <tr>
                <td>${product.id}</td>
                <td>${escapeHTML(product.name)}</td>
                <td>${escapeHTML(product.description || '-')}</td>
                <td>${Number(product.price).toLocaleString('en-US')} ₸</td>
                <td>${product.stock_quantity}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-small btn-edit"
                            onclick="editProduct(${product.id})">
                            Edit
                        </button>

                        <button class="btn-small btn-delete"
                            onclick="deleteProduct(${product.id})">
                            Delete
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

    } catch (error) {
        console.error('Products loading error:', error);

        table.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    Failed to load products
                </td>
            </tr>
        `;
    }
}

// Add or update product
document.getElementById('productForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const productData = {
        name: document.getElementById('name').value.trim(),
        description: document.getElementById('description').value.trim(),
        price: Number(document.getElementById('price').value),
        stock_quantity: Number(document.getElementById('stockQuantity').value)
    };

    try {
        if (editingProductId) {
            await api.updateProduct(editingProductId, productData);
            showMessage('Product updated successfully', 'success');
        } else {
            await api.createProduct(productData);
            showMessage('Product added successfully', 'success');
        }

        resetForm();
        loadProducts();

    } catch (error) {
        showMessage(error.message || 'Something went wrong', 'error');
    }
});

// Edit product
async function editProduct(id) {
    try {
        const response = await api.getProduct(id);
        const product = response.product || response;

        editingProductId = id;

        document.getElementById('name').value = product.name || '';
        document.getElementById('description').value = product.description || '';
        document.getElementById('price').value = product.price ?? 0;
        document.getElementById('stockQuantity').value = product.stock_quantity ?? 0;

        document.getElementById('formTitle').textContent = 'Edit Product';
        document.getElementById('submitButton').textContent = 'Update Product';
        document.getElementById('cancelButton').hidden = false;

        document.getElementById('name').focus();

    } catch (error) {
        showMessage(error.message || 'Failed to load product', 'error');
    }
}

// Delete product
async function deleteProduct(id) {
    const confirmed = confirm('Are you sure you want to delete this product?');

    if (!confirmed) {
        return;
    }

    try {
        await api.deleteProduct(id);

        if (editingProductId === id) {
            resetForm();
        }

        showMessage('Product deleted successfully', 'success');
        loadProducts();

    } catch (error) {
        showMessage(error.message || 'Failed to delete product', 'error');
    }
}

// Reset form
function resetForm() {
    editingProductId = null;

    document.getElementById('productForm').reset();
    document.getElementById('formTitle').textContent = 'Add Product';
    document.getElementById('submitButton').textContent = 'Add Product';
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
loadProducts();
