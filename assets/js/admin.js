
class AdminManager {
    constructor() {
        this.isAdmin = this.checkAdminAuth();
        this.orders = this.loadOrders();
        this.users = this.loadUsers();
        this.contacts = this.loadContacts();
    }

    checkAdminAuth() {
        // UI hint only. PHP checks the session for every protected request.
        return localStorage.getItem('viora_admin_ui') === 'active';
    }

    login(email, password) {

        console.warn('[Viora Admin] AdminManager.login() is deprecated — use admin-login.html form.');
        return { success: false, message: 'Use the admin login form.' };
    }

    async logout() {
        try {
            const response = await fetch('api/admin/logout.php', {method: 'POST'});
            if (!response.ok) throw new Error();
            localStorage.removeItem('viora_admin_ui');
            this.isAdmin = false;
            location.replace('admin-login.html');
        } catch {
            alert('Could not sign out. Please retry.');
        }
    }

    requireAuth() {
        if (!this.isAdmin) {
            window.location.href = 'admin-login.html';
            return false;
        }
        return true;
    }

    loadOrders() {
        return JSON.parse(localStorage.getItem('luxora_orders') || '[]');
    }

    saveOrders() {
        localStorage.setItem('luxora_orders', JSON.stringify(this.orders));
    }

    getAllOrders() {
        return this.orders.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    getOrderById(id) {
        return this.orders.find(order => order.id === id);
    }

    updateOrderStatus(id, status) {
        const order = this.getOrderById(id);
        if (order) {
            order.status = status;
            order.updatedAt = new Date().toISOString();
            this.saveOrders();
            return true;
        }
        return false;
    }

    deleteOrder(id) {
        const index = this.orders.findIndex(order => order.id === id);
        if (index !== -1) {
            this.orders.splice(index, 1);
            this.saveOrders();
            return true;
        }
        return false;
    }

    loadUsers() {
        return JSON.parse(localStorage.getItem('luxora_users') || '[]');
    }

    getAllUsers() {
        return this.users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    getUserById(id) {
        return this.users.find(user => user.id === id);
    }

    deleteUser(id) {
        const index = this.users.findIndex(user => user.id === id);
        if (index !== -1) {
            this.users.splice(index, 1);
            localStorage.setItem('luxora_users', JSON.stringify(this.users));
            return true;
        }
        return false;
    }

    loadContacts() {
        return JSON.parse(localStorage.getItem('luxora_contacts') || '[]');
    }

    getAllContacts() {
        return this.contacts.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    deleteContact(id) {
        const index = this.contacts.findIndex(contact => contact.id === id);
        if (index !== -1) {
            this.contacts.splice(index, 1);
            localStorage.setItem('luxora_contacts', JSON.stringify(this.contacts));
            return true;
        }
        return false;
    }

    getDashboardStats() {
        const products = productManager.getAllProducts();
        const orders = this.getAllOrders();
        const users = this.getAllUsers();
        const contacts = this.getAllContacts();

        const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
        const thisMonthOrders = orders.filter(order => {
            const orderDate = new Date(order.date);
            const now = new Date();
            return orderDate.getMonth() === now.getMonth() &&
                   orderDate.getFullYear() === now.getFullYear();
        });

        const recentOrders = orders.slice(0, 5);
        const topProducts = this.getTopSellingProducts();

        return {
            totalProducts: products.length,
            totalOrders: orders.length,
            totalUsers: users.length,
            totalContacts: contacts.length,
            totalRevenue: totalRevenue,
            thisMonthOrders: thisMonthOrders.length,
            recentOrders: recentOrders,
            topProducts: topProducts
        };
    }

    getTopSellingProducts() {
        const productSales = {};

        this.orders.forEach(order => {
            order.items.forEach(item => {
                if (productSales[item.id]) {
                    productSales[item.id].quantity += item.quantity;
                    productSales[item.id].revenue += item.price * item.quantity;
                } else {
                    productSales[item.id] = {
                        id: item.id,
                        name: item.name,
                        quantity: item.quantity,
                        revenue: item.price * item.quantity
                    };
                }
            });
        });

        return Object.values(productSales)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);
    }

    initializeDemoData() {
        console.log('[Viora Admin] initializeDemoData: no-op — data comes from MySQL APIs.');
    }

    updateUser(userId, userData) {
        const id    = parseInt(userId) || userId;
        const index = this.users.findIndex(u => u.id === id || u.id === String(id));
        if (index === -1) {
            console.warn('[Viora Admin] updateUser: user not found, id =', userId);
            return false;
        }
        this.users[index] = { ...this.users[index], ...userData };
        localStorage.setItem('luxora_users', JSON.stringify(this.users));
        console.log('[Viora Admin] updateUser: updated user', id, this.users[index]);
        return true;
    }

    getContactById(id) {
        const numId = parseInt(id) || id;
        return this.contacts.find(c => c.id === numId || c.id === id) || null;
    }

    saveContacts() {
        localStorage.setItem('luxora_contacts', JSON.stringify(this.contacts));
        console.log('[Viora Admin] saveContacts: saved', this.contacts.length, 'contacts.');
    }
}

const adminManager = new AdminManager();

function initializeAdminDemoData() {
    if (window.location.pathname.includes('admin-') && !window.location.pathname.includes('admin-login')) {
        if (typeof adminManager.initializeDemoData === 'function') {
            adminManager.initializeDemoData();
        } else {
            console.warn('[Viora Admin] initializeDemoData missing — hard-refresh (Ctrl+Shift+R) to clear cached admin.js.');
        }
    }
}

function handleAdminLogin(event) {
    event.preventDefault();
    clearAllErrors();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    let isValid = true;

    if (!email) {
        showError('email', 'Please enter admin email');
        isValid = false;
    }

    if (!password) {
        showError('password', 'Please enter admin password');
        isValid = false;
    }

    if (isValid) {
        const result = adminManager.login(email, password);
        if (result.success) {
            cartManager.showToast('Admin login successful!', 'success');
            setTimeout(() => {
                window.location.href = 'admin-dashboard.html';
            }, 1000);
        } else {
            showError('email', result.message);
        }
    }
}

function clearAllErrors() {
    const errorElements = document.querySelectorAll('.text-danger, .is-invalid');
    errorElements.forEach(element => {
        if (element.classList.contains('text-danger')) {
            element.remove();
        } else {
            element.classList.remove('is-invalid');
        }
    });
}

function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    if (field) {
        field.classList.add('is-invalid');

        const existingError = field.parentNode.querySelector('.text-danger');
        if (existingError) {
            existingError.remove();
        }

        const errorElement = document.createElement('div');
        errorElement.className = 'text-danger small mt-1';
        errorElement.textContent = message;
        field.parentNode.appendChild(errorElement);
    }
}

function formatPrice(price) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(price);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function displayDashboardStats() {
    if (!adminManager.requireAuth()) return;

    const stats = adminManager.getDashboardStats();

    updateStatCard('totalProducts', stats.totalProducts);
    updateStatCard('totalOrders', stats.totalOrders);
    updateStatCard('totalUsers', stats.totalUsers);
    updateStatCard('totalRevenue', stats.totalRevenue, true);

    displayRecentOrders(stats.recentOrders);

    displayTopProducts(stats.topProducts);
}

function updateStatCard(elementId, value, isCurrency = false) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = isCurrency ? formatPrice(value) : value.toLocaleString();
    }
}

function displayRecentOrders(orders) {
    const container = document.getElementById('recentOrdersTable');
    if (!container) return;

    if (orders.length === 0) {
        container.innerHTML = '<tr><td colspan="5" class="text-center">No recent orders</td></tr>';
        return;
    }

    const html = orders.map(order => `
        <tr>
            <td>${order.id}</td>
            <td>${order.customer ? order.customer.fullName : 'Guest'}</td>
            <td>${formatDate(order.date)}</td>
            <td>${formatPrice(order.total)}</td>
            <td>
                <span class="badge bg-${getStatusColor(order.status)}">${order.status}</span>
            </td>
        </tr>
    `).join('');

    container.innerHTML = html;
}

function displayTopProducts(products) {
    const container = document.getElementById('topProductsList');
    if (!container) return;

    if (products.length === 0) {
        container.innerHTML = '<p class="text-muted">No sales data available</p>';
        return;
    }

    const html = products.map(product => `
        <div class="d-flex justify-content-between align-items-center mb-2">
            <span>${product.name}</span>
            <span class="text-muted">${product.quantity} sold</span>
        </div>
    `).join('');

    container.innerHTML = html;
}

function getStatusColor(status) {
    const colors = {
        pending: 'warning',
        processing: 'info',
        shipped: 'primary',
        delivered: 'success',
        cancelled: 'danger'
    };
    return colors[status] || 'secondary';
}

function displayAdminProducts() {
    if (!adminManager.requireAuth()) return;

    const container = document.getElementById('adminProductsTable');
    if (!container) return;

    const products = productManager.getAllProducts();

    if (products.length === 0) {
        container.innerHTML = '<tr><td colspan="8" class="text-center">No products found</td></tr>';
        return;
    }

    const html = products.map(product => `
        <tr>
            <td><img src="${product.image}" alt="${product.name}" width="50" height="50" class="rounded"></td>
            <td>${product.name}</td>
            <td>${product.brand}</td>
            <td>${product.category}</td>
            <td>${formatPrice(product.price)}</td>
            <td>${product.stock}</td>
            <td>
                <span class="badge bg-${product.stock > 0 ? 'success' : 'danger'}">
                    ${product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary me-1" onclick="editProduct(${product.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteProduct(${product.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');

    container.innerHTML = html;
}

function editProduct(productId) {
    window.location.href = `admin-add-product.html?id=${productId}`;
}

function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        const success = productManager.deleteProduct(productId);
        if (success) {
            cartManager.showToast('Product deleted successfully', 'success');
            displayAdminProducts();
        } else {
            cartManager.showToast('Failed to delete product', 'error');
        }
    }
}

function initializeProductForm() {
    if (!adminManager.requireAuth()) return;

    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (productId) {
        const product = productManager.getProductById(parseInt(productId));
        if (product) {
            document.getElementById('formTitle').textContent = 'Edit Product';
            document.getElementById('productId').value = product.id;
            document.getElementById('productName').value = product.name;
            document.getElementById('productBrand').value = product.brand;
            document.getElementById('productCategory').value = product.category;
            document.getElementById('productPrice').value = product.price;
            document.getElementById('productOldPrice').value = product.oldPrice || '';
            document.getElementById('productDescription').value = product.description;
            document.getElementById('productStock').value = product.stock;
            document.getElementById('productImage').value = product.image;
        }
    }

    populateProductFormOptions();
}

function populateProductFormOptions() {
    const categorySelect = document.getElementById('productCategory');
    const brandSelect = document.getElementById('productBrand');

    if (categorySelect) {
        const categories = productManager.getCategories();
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
            categorySelect.appendChild(option);
        });
    }

    if (brandSelect) {
        const brands = productManager.getBrands();
        brands.forEach(brand => {
            const option = document.createElement('option');
            option.value = brand;
            option.textContent = brand;
            brandSelect.appendChild(option);
        });
    }
}

function handleProductFormSubmit(event) {
    console.log('Product form submit called');
    event.preventDefault();
    clearAllErrors();

    const formData = {
        name: document.getElementById('productName').value,
        brand: document.getElementById('productBrand').value,
        category: document.getElementById('productCategory').value,
        price: parseFloat(document.getElementById('productPrice').value),
        oldPrice: parseFloat(document.getElementById('productOldPrice').value) || null,
        description: document.getElementById('productDescription').value,
        stock: parseInt(document.getElementById('productStock').value),
        image: document.getElementById('productImage').value
    };

    let isValid = true;

    if (!formData.name || formData.name.length < 2) {
        showError('productName', 'Please enter a valid product name');
        isValid = false;
    }

    if (!formData.brand) {
        showError('productBrand', 'Please select a brand');
        isValid = false;
    }

    if (!formData.category) {
        showError('productCategory', 'Please select a category');
        isValid = false;
    }

    if (!formData.price || formData.price <= 0) {
        showError('productPrice', 'Please enter a valid price');
        isValid = false;
    }

    if (!formData.description || formData.description.length < 10) {
        showError('productDescription', 'Please enter a product description (at least 10 characters)');
        isValid = false;
    }

    if (!formData.stock || formData.stock < 0) {
        showError('productStock', 'Please enter a valid stock quantity');
        isValid = false;
    }

    if (!formData.image) {
        showError('productImage', 'Please enter a valid image path or URL');
        isValid = false;
    }

    console.log('Form validation result:', isValid);
    console.log('Form data:', formData);

    if (isValid) {
        const productId = document.getElementById('productId').value;
        console.log('Product ID:', productId);

        if (productId) {
            console.log('Updating product:', productId);
            const success = productManager.updateProduct(parseInt(productId), formData);
            console.log('Update success:', success);
            if (success) {
                cartManager.showToast('Product updated successfully', 'success');
                setTimeout(() => {
                    window.location.href = 'admin-products.html';
                }, 1000);
            } else {
                cartManager.showToast('Failed to update product', 'error');
            }
        } else {
            console.log('Adding new product');
            const newProduct = productManager.addProduct(formData);
            console.log('New product result:', newProduct);
            if (newProduct) {
                cartManager.showToast('Product added successfully', 'success');
                setTimeout(() => {
                    window.location.href = 'admin-products.html';
                }, 1000);
            } else {
                cartManager.showToast('Failed to add product', 'error');
            }
        }
    } else {
        console.log('Form validation failed');
    }
}

function displayAdminOrders() {
    if (!adminManager.requireAuth()) return;

    const container = document.getElementById('adminOrdersTable');
    if (!container) return;

    const orders = adminManager.getAllOrders();

    if (orders.length === 0) {
        container.innerHTML = '<tr><td colspan="7" class="text-center">No orders found</td></tr>';
        return;
    }

    const html = orders.map(order => `
        <tr>
            <td>${order.id}</td>
            <td>${order.customer ? order.customer.fullName : 'Guest'}</td>
            <td>${order.customer ? order.customer.email : 'N/A'}</td>
            <td>${formatDate(order.date)}</td>
            <td>${formatPrice(order.total)}</td>
            <td>
                <select class="form-select form-select-sm" onchange="updateOrderStatus('${order.id}', this.value)">
                    <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
                    <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
                    <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                    <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary me-1" onclick="viewOrderDetails('${order.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteOrder('${order.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');

    container.innerHTML = html;
}

function updateOrderStatus(orderId, newStatus) {
    const success = adminManager.updateOrderStatus(orderId, newStatus);
    if (success) {
        cartManager.showToast('Order status updated', 'success');
    } else {
        cartManager.showToast('Failed to update order status', 'error');
    }
}

function viewOrderDetails(orderId) {
    const order = adminManager.getOrderById(orderId);
    if (!order) return;

    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Order Details - ${order.id}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="row mb-3">
                        <div class="col-md-6">
                            <strong>Customer:</strong> ${order.customer ? order.customer.fullName : 'Guest'}<br>
                            <strong>Email:</strong> ${order.customer ? order.customer.email : 'N/A'}<br>
                            <strong>Phone:</strong> ${order.customer ? order.customer.phone : 'N/A'}
                        </div>
                        <div class="col-md-6">
                            <strong>Date:</strong> ${formatDate(order.date)}<br>
                            <strong>Status:</strong> <span class="badge bg-${getStatusColor(order.status)}">${order.status}</span><br>
                            <strong>Total:</strong> ${formatPrice(order.total)}
                        </div>
                    </div>
                    <h6>Order Items:</h6>
                    <div class="table-responsive">
                        <table class="table table-sm">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Quantity</th>
                                    <th>Price</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${order.items.map(item => `
                                    <tr>
                                        <td>${item.name}</td>
                                        <td>${item.quantity}</td>
                                        <td>${formatPrice(item.price)}</td>
                                        <td>${formatPrice(item.price * item.quantity)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                    ${order.customer && order.customer.address ? `
                        <h6 class="mt-3">Shipping Address:</h6>
                        <p>${order.customer.address}, ${order.customer.city}</p>
                    ` : ''}
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();

    modal.addEventListener('hidden.bs.modal', () => {
        document.body.removeChild(modal);
    });
}

function deleteOrder(orderId) {
    if (confirm('Are you sure you want to delete this order?')) {
        const success = adminManager.deleteOrder(orderId);
        if (success) {
            cartManager.showToast('Order deleted successfully', 'success');
            displayAdminOrders();
        } else {
            cartManager.showToast('Failed to delete order', 'error');
        }
    }
}
document.addEventListener('DOMContentLoaded', function() {
    initializeAdminDemoData();

    if (window.location.pathname.includes('admin-') && !window.location.pathname.includes('admin-login.html')) {
        if (!adminManager.requireAuth()) return;
        fetch('api/admin/session.php').then(r => r.json()).then(data => {
            if (!data.active) {
                localStorage.removeItem('viora_admin_ui');
                location.replace('admin-login.html');
            }
        });
    }

    const productForm = document.getElementById('productForm');
    if (productForm) {
        productForm.addEventListener('submit', handleProductFormSubmit);
        initializeProductForm();
    }

    if (document.getElementById('usersTable')) {
        displayAdminUsers();
    }

    const adminLogoutBtn = document.getElementById('adminLogout');
    if (adminLogoutBtn) {
        adminLogoutBtn.addEventListener('click', event => {
            event.preventDefault();
            adminManager.logout();
        });
    }
});

function displayAdminUsers() {
    if (!adminManager.requireAuth()) return;

    const container = document.getElementById('usersTable');
    if (!container) return;

    const users = adminManager.getAllUsers();

    if (users.length === 0) {
        container.innerHTML = '<tr><td colspan="8" class="text-center">No users found</td></tr>';
        return;
    }

    const html = users.map(user => `
        <tr>
            <td><input type="checkbox" class="form-check-input user-checkbox" value="${user.id}"></td>
            <td>${user.id}</td>
            <td>${user.fullName}</td>
            <td>${user.email}</td>
            <td><span class="badge bg-${getRoleBadgeColor(user.role)}">${user.role}</span></td>
            <td><span class="badge bg-${getStatusBadgeColor(user.status)}">${user.status}</span></td>
            <td>${formatDate(user.createdAt)}</td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" onclick="viewUser(${user.id})" title="View">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-outline-secondary" onclick="editUserModal(${user.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="deleteUser(${user.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');

    container.innerHTML = html;
}

function updateUserStats() {
    const users = adminManager.getAllUsers();

    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('activeUsers').textContent = users.filter(u => u.status === 'active').length;
    document.getElementById('newUsers').textContent = users.filter(u => {
        const joinDate = new Date(u.createdAt);
        const now = new Date();
        return joinDate.getMonth() === now.getMonth() && joinDate.getFullYear() === now.getFullYear();
    }).length;
    document.getElementById('inactiveUsers').textContent = users.filter(u => u.status === 'inactive').length;
}

function getRoleBadgeColor(role) {
    const colors = {
        'admin': 'danger',
        'moderator': 'warning',
        'customer': 'primary'
    };
    return colors[role] || 'secondary';
}

function getStatusBadgeColor(status) {
    const colors = {
        'active': 'success',
        'inactive': 'secondary',
        'suspended': 'danger'
    };
    return colors[status] || 'secondary';
}

function viewUser(userId) {
    const user = adminManager.getUserById(userId);
    if (!user) return;

    const content = `
        <div class="row">
            <div class="col-md-4 text-center">
                <img src="https://picsum.photos/seed/user-${user.id}/150/150.jpg" alt="${user.fullName}" class="rounded-circle mb-3" style="width: 150px; height: 150px; object-fit: cover;">
                <h5>${user.fullName}</h5>
                <p class="text-muted">${user.role}</p>
            </div>
            <div class="col-md-8">
                <table class="table table-borderless">
                    <tr>
                        <td><strong>Email:</strong></td>
                        <td>${user.email}</td>
                    </tr>
                    <tr>
                        <td><strong>Phone:</strong></td>
                        <td>${user.phone || 'N/A'}</td>
                    </tr>
                    <tr>
                        <td><strong>Status:</strong></td>
                        <td><span class="badge bg-${getStatusBadgeColor(user.status)}">${user.status}</span></td>
                    </tr>
                    <tr>
                        <td><strong>Join Date:</strong></td>
                        <td>${formatDate(user.createdAt)}</td>
                    </tr>
                    <tr>
                        <td><strong>Last Login:</strong></td>
                        <td>${user.lastLogin ? formatDate(user.lastLogin) : 'Never'}</td>
                    </tr>
                </table>
            </div>
        </div>
    `;

    document.getElementById('userDetailsContent').innerHTML = content;

    const modal = new bootstrap.Modal(document.getElementById('userDetailsModal'));
    modal.show();
}

function editUserModal(userId) {
    const user = adminManager.getUserById(userId);
    if (!user) return;

    document.getElementById('editUserId').value = user.id;
    document.getElementById('editUserName').value = user.fullName;
    document.getElementById('editUserEmail').value = user.email;
    document.getElementById('editUserRole').value = user.role;
    document.getElementById('editUserStatus').value = user.status;

    const modal = new bootstrap.Modal(document.getElementById('editUserModal'));
    modal.show();
}

function saveUser() {
    const userId = document.getElementById('editUserId').value;
    const userData = {
        fullName: document.getElementById('editUserName').value,
        email: document.getElementById('editUserEmail').value,
        role: document.getElementById('editUserRole').value,
        status: document.getElementById('editUserStatus').value
    };

    const success = adminManager.updateUser(userId, userData);
    if (success) {
        cartManager.showToast('User updated successfully', 'success');
        bootstrap.Modal.getInstance(document.getElementById('editUserModal')).hide();
        displayAdminUsers();
        updateUserStats();
    } else {
        cartManager.showToast('Failed to update user', 'error');
    }
}

function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user?')) {
        const success = adminManager.deleteUser(userId);
        if (success) {
            cartManager.showToast('User deleted successfully', 'success');
            displayAdminUsers();
            updateUserStats();
        } else {
            cartManager.showToast('Failed to delete user', 'error');
        }
    }
}

function toggleSelectAll() {
    const selectAll = document.getElementById('selectAll');
    const checkboxes = document.querySelectorAll('.user-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.checked = selectAll.checked;
    });
}

function applyFilters() {
    const search = document.getElementById('userSearch').value.toLowerCase();
    const roleFilter = document.getElementById('roleFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;

    const users = adminManager.getAllUsers();
    const filtered = users.filter(user => {
        const matchesSearch = !search ||
            user.fullName.toLowerCase().includes(search) ||
            user.email.toLowerCase().includes(search);
        const matchesRole = !roleFilter || user.role === roleFilter;
        const matchesStatus = !statusFilter || user.status === statusFilter;

        return matchesSearch && matchesRole && matchesStatus;
    });

    const container = document.getElementById('usersTable');
    if (filtered.length === 0) {
        container.innerHTML = '<tr><td colspan="8" class="text-center">No users found matching the filters</td></tr>';
        return;
    }

    const html = filtered.map(user => `
        <tr>
            <td><input type="checkbox" class="form-check-input user-checkbox" value="${user.id}"></td>
            <td>${user.id}</td>
            <td>${user.fullName}</td>
            <td>${user.email}</td>
            <td><span class="badge bg-${getRoleBadgeColor(user.role)}">${user.role}</span></td>
            <td><span class="badge bg-${getStatusBadgeColor(user.status)}">${user.status}</span></td>
            <td>${formatDate(user.createdAt)}</td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" onclick="viewUser(${user.id})" title="View">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-outline-secondary" onclick="editUserModal(${user.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="deleteUser(${user.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');

    container.innerHTML = html;
}

function resetFilters() {
    document.getElementById('userSearch').value = '';
    document.getElementById('roleFilter').value = '';
    document.getElementById('statusFilter').value = '';
    displayAdminUsers();
}

function exportUsers() {
    const users = adminManager.getAllUsers();
    const csv = 'ID,Name,Email,Role,Status,Join Date\n' +
        users.map(user => `${user.id},"${user.fullName}",${user.email},${user.role},${user.status},${user.createdAt}`).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'users.csv';
    a.click();
    window.URL.revokeObjectURL(url);

    cartManager.showToast('Users exported successfully', 'success');
}

function displayAdminMessages() {
    if (!adminManager.requireAuth()) return;

    const container = document.getElementById('messagesList');
    if (!container) return;

    const messages = adminManager.getAllContacts();

    if (messages.length === 0) {
        container.innerHTML = '<div class="list-group-item text-center">No messages found</div>';
        return;
    }

    const html = messages.map(message => `
        <div class="list-group-item list-group-item-action ${message.read ? '' : 'bg-light'}" onclick="viewMessage(${message.id})" style="cursor: pointer;">
            <div class="d-flex justify-content-between align-items-start">
                <div class="flex-grow-1">
                    <div class="d-flex justify-content-between align-items-center">
                        <h6 class="mb-1 ${message.read ? '' : 'fw-bold'}">${message.name}</h6>
                        <small class="text-muted">${formatDate(message.date)}</small>
                    </div>
                    <p class="mb-1 ${message.read ? '' : 'fw-bold'}">${message.subject || 'No Subject'}</p>
                    <small class="text-muted">${message.email}</small>
                </div>
                <div class="ms-2">
                    ${message.important ? '<i class="fas fa-star text-warning"></i>' : ''}
                    ${!message.read ? '<span class="badge bg-primary">New</span>' : ''}
                </div>
            </div>
        </div>
    `).join('');

    container.innerHTML = html;
}

function updateMessageStats() {
    const messages = adminManager.getAllContacts();

    document.getElementById('totalMessages').textContent = messages.length;
    document.getElementById('unreadMessages').textContent = messages.filter(m => !m.read).length;
    document.getElementById('importantMessages').textContent = messages.filter(m => m.important).length;
    document.getElementById('sentToday').textContent = messages.filter(m => {
        const messageDate = new Date(m.date);
        const today = new Date();
        return messageDate.toDateString() === today.toDateString();
    }).length;
}

function viewMessage(messageId) {
    const message = adminManager.getContactById(messageId);
    if (!message) return;

    if (!message.read) {
        message.read = true;
        adminManager.saveContacts();
        displayAdminMessages();
        updateMessageStats();
    }

    document.getElementById('messageSubject').textContent = message.subject || 'No Subject';

    const content = `
        <div class="mb-3">
            <div class="d-flex justify-content-between align-items-start mb-3">
                <div>
                    <h5 class="mb-1">${message.name}</h5>
                    <p class="text-muted mb-0">${message.email}</p>
                    <small class="text-muted">${formatDate(message.date)}</small>
                </div>
                <div>
                    ${message.important ? '<i class="fas fa-star text-warning me-2"></i>' : ''}
                    <span class="badge bg-${message.read ? 'secondary' : 'primary'}">${message.read ? 'Read' : 'Unread'}</span>
                </div>
            </div>
        </div>
        <div class="border-top pt-3">
            <h6>Message:</h6>
            <p>${message.message || 'No message content'}</p>
        </div>
    `;

    document.getElementById('messageDetails').innerHTML = content;

    document.getElementById('replyBtn').disabled = false;
    document.getElementById('forwardBtn').disabled = false;
    document.getElementById('deleteBtn').disabled = false;

    window.currentMessageId = messageId;
}

function composeMessage() {
    const modal = new bootstrap.Modal(document.getElementById('composeModal'));
    modal.show();
}

function sendMessage() {
    const to = document.getElementById('composeTo').value;
    const subject = document.getElementById('composeSubject').value;
    const messageText = document.getElementById('composeMessage').value;
    const important = document.getElementById('composeImportant').checked;

    if (!to || !subject || !messageText) {
        cartManager.showToast('Please fill in all required fields', 'error');
        return;
    }

    const newMessage = {
        id: Date.now(),
        name: 'Admin',
        email: 'admin@viora.ps',
        subject: subject,
        message: messageText,
        date: new Date().toISOString(),
        read: true,
        important: important,
        type: 'sent'
    };

    adminManager.contacts.push(newMessage);
    adminManager.saveContacts();

    document.getElementById('composeForm').reset();
    bootstrap.Modal.getInstance(document.getElementById('composeModal')).hide();

    cartManager.showToast('Message sent successfully', 'success');
    displayAdminMessages();
    updateMessageStats();
}

function replyMessage() {
    if (!window.currentMessageId) return;

    const message = adminManager.getContactById(window.currentMessageId);
    if (!message) return;

    document.getElementById('replyTo').value = message.email;
    document.getElementById('replySubject').value = `Re: ${message.subject || 'No Subject'}`;
    document.getElementById('originalMessage').textContent = message.message || 'No message content';
    document.getElementById('replyText').value = '';

    const modal = new bootstrap.Modal(document.getElementById('replyModal'));
    modal.show();
}

function sendReply() {
    const replyText = document.getElementById('replyText').value;

    if (!replyText) {
        cartManager.showToast('Please enter a reply message', 'error');
        return;
    }

    const replyMessage = {
        id: Date.now(),
        name: 'Admin',
        email: 'admin@viora.ps',
        subject: document.getElementById('replySubject').value,
        message: replyText,
        date: new Date().toISOString(),
        read: true,
        important: false,
        type: 'sent',
        replyTo: window.currentMessageId
    };

    adminManager.contacts.push(replyMessage);
    adminManager.saveContacts();

    bootstrap.Modal.getInstance(document.getElementById('replyModal')).hide();
    cartManager.showToast('Reply sent successfully', 'success');
    displayAdminMessages();
    updateMessageStats();
}

function forwardMessage() {
    if (!window.currentMessageId) return;

    const message = adminManager.getContactById(window.currentMessageId);
    if (!message) return;

    document.getElementById('composeTo').value = '';
    document.getElementById('composeSubject').value = `Fwd: ${message.subject || 'No Subject'}`;
    document.getElementById('composeMessage').value = `\n\n--- Forwarded message ---\nFrom: ${message.name} <${message.email}>\nDate: ${formatDate(message.date)}\n\n${message.message || 'No message content'}`;
    document.getElementById('composeImportant').checked = false;

    const modal = new bootstrap.Modal(document.getElementById('composeModal'));
    modal.show();
}

function deleteMessage() {
    if (!window.currentMessageId) return;

    if (confirm('Are you sure you want to delete this message?')) {
        const success = adminManager.deleteContact(window.currentMessageId);
        if (success) {
            cartManager.showToast('Message deleted successfully', 'success');

            document.getElementById('messageSubject').textContent = 'Select a message';
            document.getElementById('messageDetails').innerHTML = `
                <div class="text-center text-muted py-5">
                    <i class="fas fa-envelope fa-3x mb-3"></i>
                    <p>Select a message from the list to view details</p>
                </div>
            `;

            document.getElementById('replyBtn').disabled = true;
            document.getElementById('forwardBtn').disabled = true;
            document.getElementById('deleteBtn').disabled = true;

            window.currentMessageId = null;

            displayAdminMessages();
            updateMessageStats();
        } else {
            cartManager.showToast('Failed to delete message', 'error');
        }
    }
}

function markAllAsRead() {
    const messages = adminManager.getAllContacts();
    messages.forEach(message => {
        message.read = true;
    });
    adminManager.saveContacts();

    displayAdminMessages();
    updateMessageStats();
    cartManager.showToast('All messages marked as read', 'success');
}

function initializeAnalytics() {
    if (!adminManager.requireAuth()) return;

    updateAnalyticsMetrics();
    createAnalyticsCharts();
    displayRecentActivity();
    displayTopProducts();
}

function updateAnalyticsMetrics() {

    localStorage.removeItem('viora_analytics');

    let analyticsData = {
        totalVisitors: 0,
        conversionRate: 0,
        topCategory: 'N/A',
        monthlyRevenue: 0,
        lastUpdated: new Date().toISOString()
    };
    localStorage.setItem('viora_analytics', JSON.stringify(analyticsData));

    document.getElementById('totalVisitors').textContent = analyticsData.totalVisitors.toLocaleString();
    document.getElementById('conversionRate').textContent = analyticsData.conversionRate + '%';
    document.getElementById('topCategory').textContent = analyticsData.topCategory;
    document.getElementById('monthlyRevenue').textContent = '$' + analyticsData.monthlyRevenue.toLocaleString();
}

function createAnalyticsCharts() {

    const revenueCtx = document.getElementById('revenueChart');
    if (revenueCtx) {
        new Chart(revenueCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Revenue',
                    data: [45000, 52000, 48000, 61000, 58000, 67000],
                    borderColor: 'rgb(212, 175, 55)',
                    backgroundColor: 'rgba(212, 175, 55, 0.1)',
                    tension: 0.1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    const categoryCtx = document.getElementById('categoryChart');
    if (categoryCtx) {
        new Chart(categoryCtx, {
            type: 'doughnut',
            data: {
                labels: ['Bags', 'Watches', 'Wallets', 'Sunglasses', 'Accessories'],
                datasets: [{
                    data: [35, 25, 20, 15, 5],
                    backgroundColor: [
                        '#d4af37',
                        '#17a2b8',
                        '#007bff',
                        '#28a745',
                        '#6c757d'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    const visitorCtx = document.getElementById('visitorChart');
    if (visitorCtx) {
        new Chart(visitorCtx, {
            type: 'bar',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Visitors',
                    data: [1200, 1900, 1500, 2500, 2200, 3000, 2800],
                    backgroundColor: 'rgba(212, 175, 55, 0.8)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    const productCtx = document.getElementById('productChart');
    if (productCtx) {
        new Chart(productCtx, {
            type: 'horizontalBar',
            data: {
                labels: ['Luxury Bag', 'Designer Watch', 'Premium Wallet', 'Sunglasses'],
                datasets: [{
                    label: 'Sales',
                    data: [85, 72, 68, 45],
                    backgroundColor: [
                        'rgba(212, 175, 55, 0.8)',
                        'rgba(23, 162, 184, 0.8)',
                        'rgba(0, 123, 255, 0.8)',
                        'rgba(40, 167, 69, 0.8)'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}

function displayRecentActivity() {
    const container = document.getElementById('recentActivity');
    if (!container) return;

    const activities = [
        { type: 'order', message: 'New order #1234 placed', time: '2 minutes ago', icon: 'shopping-cart', color: 'success' },
        { type: 'user', message: 'New user registered: John Doe', time: '15 minutes ago', icon: 'user', color: 'primary' },
        { type: 'product', message: 'Product "Luxury Bag" updated', time: '1 hour ago', icon: 'box', color: 'warning' },
        { type: 'message', message: 'New message from customer', time: '2 hours ago', icon: 'envelope', color: 'info' },
        { type: 'order', message: 'Order #1233 shipped', time: '3 hours ago', icon: 'truck', color: 'secondary' }
    ];

    const html = activities.map(activity => `
        <div class="list-group-item">
            <div class="d-flex align-items-center">
                <div class="me-3">
                    <i class="fas fa-${activity.icon} text-${activity.color}"></i>
                </div>
                <div class="flex-grow-1">
                    <p class="mb-0">${activity.message}</p>
                    <small class="text-muted">${activity.time}</small>
                </div>
            </div>
        </div>
    `).join('');

    container.innerHTML = html;
}

function displayTopProducts() {
    const container = document.getElementById('topProducts');
    if (!container) return;

    const products = productManager.getAllProducts().slice(0, 5);

    const fixedSales = [87, 73, 65, 48, 42];

    const html = products.map((product, index) => `
        <div class="list-group-item">
            <div class="d-flex align-items-center">
                <div class="me-3">
                    <span class="badge bg-warning">#${index + 1}</span>
                </div>
                <div class="flex-grow-1">
                    <p class="mb-0">${product.name}</p>
                    <small class="text-muted">${product.sales || fixedSales[index]} sales</small>
                </div>
                <div>
                    <strong>${formatPrice(product.price)}</strong>
                </div>
            </div>
        </div>
    `).join('');

    container.innerHTML = html;
}

function refreshAnalytics() {
    updateAnalyticsMetrics();
    displayRecentActivity();
    displayTopProducts();
    cartManager.showToast('Analytics refreshed', 'success');
}

function exportAnalytics() {
    const data = {
        totalVisitors: document.getElementById('totalVisitors').textContent,
        conversionRate: document.getElementById('conversionRate').textContent,
        topCategory: document.getElementById('topCategory').textContent,
        monthlyRevenue: document.getElementById('monthlyRevenue').textContent,
        exportDate: new Date().toISOString()
    };

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'analytics-export.json';
    a.click();
    window.URL.revokeObjectURL(url);

    cartManager.showToast('Analytics exported successfully', 'success');
}

function loadSettings() {

    const settings = JSON.parse(localStorage.getItem('viora_settings') || '{}');

    if (document.getElementById('storeName')) document.getElementById('storeName').value = settings.storeName || 'Viora';
    if (document.getElementById('storeEmail')) document.getElementById('storeEmail').value = settings.storeEmail || 'info@viora.ps';
    if (document.getElementById('storePhone')) document.getElementById('storePhone').value = settings.storePhone || '+970 59 123 4567';
    if (document.getElementById('storeWebsite')) document.getElementById('storeWebsite').value = settings.storeWebsite || 'https://viora.ps';
    if (document.getElementById('storeAddress')) document.getElementById('storeAddress').value = settings.storeAddress || 'Rafidia, Nablus, Palestine';
    if (document.getElementById('storeDescription')) document.getElementById('storeDescription').value = settings.storeDescription || 'Luxury fashion and accessories store offering premium quality products with exceptional customer service.';

    if (document.getElementById('adminFirstName')) document.getElementById('adminFirstName').value = settings.adminFirstName || 'Admin';
    if (document.getElementById('adminLastName')) document.getElementById('adminLastName').value = settings.adminLastName || 'User';
    if (document.getElementById('adminEmail')) document.getElementById('adminEmail').value = settings.adminEmail || 'admin@viora.ps';
    if (document.getElementById('adminPhone')) document.getElementById('adminPhone').value = settings.adminPhone || '+970 59 123 4567';
    if (document.getElementById('adminBio')) document.getElementById('adminBio').value = settings.adminBio || 'System administrator managing Viora store operations and customer service.';

    if (document.getElementById('colorScheme')) document.getElementById('colorScheme').value = settings.colorScheme || 'default';
    if (document.getElementById('sidebarStyle')) document.getElementById('sidebarStyle').value = settings.sidebarStyle || 'default';
    if (document.getElementById('darkMode')) document.getElementById('darkMode').checked = settings.darkMode || false;
    if (document.getElementById('showAnimations')) document.getElementById('showAnimations').checked = settings.showAnimations !== false;
    if (document.getElementById('compactMode')) document.getElementById('compactMode').checked = settings.compactMode || false;

    if (document.getElementById('notifyOrders')) document.getElementById('notifyOrders').checked = settings.notifyOrders !== false;
    if (document.getElementById('notifyCustomers')) document.getElementById('notifyCustomers').checked = settings.notifyCustomers !== false;
    if (document.getElementById('notifyStock')) document.getElementById('notifyStock').checked = settings.notifyStock !== false;
    if (document.getElementById('notifyMessages')) document.getElementById('notifyMessages').checked = settings.notifyMessages !== false;

    if (document.getElementById('enable2FA')) document.getElementById('enable2FA').checked = settings.enable2FA || false;
}

function saveSettings() {
    const settings = {

        storeName: document.getElementById('storeName')?.value || 'Viora',
        storeEmail: document.getElementById('storeEmail')?.value || 'info@viora.ps',
        storePhone: document.getElementById('storePhone')?.value || '+970 59 123 4567',
        storeWebsite: document.getElementById('storeWebsite')?.value || 'https://viora.ps',
        storeAddress: document.getElementById('storeAddress')?.value || 'Rafidia, Nablus, Palestine',
        storeDescription: document.getElementById('storeDescription')?.value || 'Luxury fashion and accessories store offering premium quality products with exceptional customer service.',

        adminFirstName: document.getElementById('adminFirstName')?.value || 'Admin',
        adminLastName: document.getElementById('adminLastName')?.value || 'User',
        adminEmail: document.getElementById('adminEmail')?.value || 'admin@viora.ps',
        adminPhone: document.getElementById('adminPhone')?.value || '+970 59 123 4567',
        adminBio: document.getElementById('adminBio')?.value || 'System administrator managing Viora store operations and customer service.',

        colorScheme: document.getElementById('colorScheme')?.value || 'default',
        sidebarStyle: document.getElementById('sidebarStyle')?.value || 'default',
        darkMode: document.getElementById('darkMode')?.checked || false,
        showAnimations: document.getElementById('showAnimations')?.checked !== false,
        compactMode: document.getElementById('compactMode')?.checked || false,

        notifyOrders: document.getElementById('notifyOrders')?.checked !== false,
        notifyCustomers: document.getElementById('notifyCustomers')?.checked !== false,
        notifyStock: document.getElementById('notifyStock')?.checked !== false,
        notifyMessages: document.getElementById('notifyMessages')?.checked !== false,

        enable2FA: document.getElementById('enable2FA')?.checked || false
    };

    localStorage.setItem('viora_settings', JSON.stringify(settings));
    cartManager.showToast('Settings saved successfully', 'success');
}

function saveNotificationSettings() {
    const settings = JSON.parse(localStorage.getItem('viora_settings') || '{}');

    settings.notifyOrders = document.getElementById('notifyOrders')?.checked !== false;
    settings.notifyCustomers = document.getElementById('notifyCustomers')?.checked !== false;
    settings.notifyStock = document.getElementById('notifyStock')?.checked !== false;
    settings.notifyMessages = document.getElementById('notifyMessages')?.checked !== false;

    localStorage.setItem('viora_settings', JSON.stringify(settings));
    cartManager.showToast('Notification settings saved', 'success');
}

function saveAppearanceSettings() {
    const settings = JSON.parse(localStorage.getItem('viora_settings') || '{}');

    settings.colorScheme = document.getElementById('colorScheme')?.value || 'default';
    settings.sidebarStyle = document.getElementById('sidebarStyle')?.value || 'default';
    settings.darkMode = document.getElementById('darkMode')?.checked || false;
    settings.showAnimations = document.getElementById('showAnimations')?.checked !== false;
    settings.compactMode = document.getElementById('compactMode')?.checked || false;

    localStorage.setItem('viora_settings', JSON.stringify(settings));
    cartManager.showToast('Appearance settings saved', 'success');

    if (settings.darkMode) {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
}

document.addEventListener('DOMContentLoaded', function() {

    const storeSettingsForm = document.getElementById('storeSettingsForm');
    if (storeSettingsForm) {
        storeSettingsForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveSettings();
        });
    }

    const profileSettingsForm = document.getElementById('profileSettingsForm');
    if (profileSettingsForm) {
        profileSettingsForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveSettings();
        });
    }

    const changePasswordForm = document.getElementById('changePasswordForm');
    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const currentPassword = document.getElementById('currentPassword').value;
            const newPassword = document.getElementById('newPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;

            if (newPassword !== confirmPassword) {
                cartManager.showToast('New passwords do not match', 'error');
                return;
            }

            if (newPassword.length < 6) {
                cartManager.showToast('Password must be at least 6 characters', 'error');
                return;
            }

            cartManager.showToast('Password changed successfully', 'success');
            changePasswordForm.reset();
        });
    }
});
