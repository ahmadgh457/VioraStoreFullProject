
class CartManager {

    constructor() {

        this.cart     = this._lsGet('luxora_cart',     []);
        this.wishlist = this._lsGet('luxora_wishlist',  []);

        this._initPromise = null;
    }

    _lsGet(key, fallback) {
        try {
            const v = localStorage.getItem(key);
            return v ? JSON.parse(v) : fallback;
        } catch { return fallback; }
    }

    _lsSet(key, val) {
        try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
    }

    _userId() {
        try {
            const u = authManager.getCurrentUser();
            return u ? u.id : null;
        } catch { return null; }
    }

    _isLoggedIn() {
        return this._userId() !== null;
    }

    _body(extra = {}) {
        return JSON.stringify({ ...extra, user_id: this._userId() });
    }

    async _api(url, options = {}) {
        try {
            const resp = await fetch(url, { credentials: 'same-origin', ...options });
            const data = await resp.json();
            console.log(`[Viora Cart] ${options.method || 'GET'} ${url}`, data);
            return data;
        } catch (err) {
            console.error(`[Viora Cart] Network error → ${url}`, err);
            return { success: false, message: 'Network error — is XAMPP running?' };
        }
    }

    init() {
        if (!this._initPromise) {
            this._initPromise = this._doInit();
        }
        return this._initPromise;
    }

    async _doInit() {
        if (!this._isLoggedIn()) {
            console.log('[Viora Cart] Guest — using localStorage only.');
            return;
        }

        console.log('[Viora Cart] Logged in — loading cart & wishlist from MySQL…');

        const uid = this._userId();
        const [cartData, wlData] = await Promise.all([
            this._api(`api/cart/get_cart.php?user_id=${uid}`),
            this._api(`api/wishlist/get_wishlist.php?user_id=${uid}`),
        ]);

        if (cartData.success) {
            this.cart = cartData.items;
            this._lsSet('luxora_cart', this.cart);
            console.log(`[Viora Cart] Cart loaded: ${this.cart.length} item(s)`);
        }

        if (wlData.success) {
            this.wishlist = wlData.items;
            this._lsSet('luxora_wishlist', this.wishlist);
            console.log(`[Viora Cart] Wishlist loaded: ${this.wishlist.length} item(s)`);
        }

        this.updateCartCount();
        this.updateWishlistCount();

        if (document.getElementById('cartItems'))     this.displayCartItems();
        if (document.getElementById('wishlistItems')) this.displayWishlistItems();
    }

    async addToCart(productId, quantity = 1) {
        const product = productManager.getProductById(productId);
        if (!product) { this.showToast('Product not found', 'error'); return false; }

        if (this._isLoggedIn()) {

            const data = await this._api('api/cart/add_to_cart.php', {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    this._body({ product_id: productId, quantity }),
            });

            if (!data.success) {
                this.showToast(data.message || 'Could not add to cart', 'error');
                return false;
            }

            const existing = this.cart.find(i => i.id === productId);
            if (existing) {
                existing.quantity = data.new_quantity;
            } else {
                this.cart.push({
                    id: product.id, name: product.name, brand: product.brand,
                    price: product.price, image: product.image,
                    quantity, stock: product.stock,
                });
            }
            this._lsSet('luxora_cart', this.cart);

        } else {

            if (product.stock < quantity) { this.showToast('Insufficient stock', 'error'); return false; }
            const existing = this.cart.find(i => i.id === productId);
            if (existing) {
                const newQty = existing.quantity + quantity;
                if (newQty > product.stock) { this.showToast('Insufficient stock', 'error'); return false; }
                existing.quantity = newQty;
            } else {
                this.cart.push({
                    id: product.id, name: product.name, brand: product.brand,
                    price: product.price, image: product.image,
                    quantity, stock: product.stock,
                });
            }
            this._lsSet('luxora_cart', this.cart);
        }

        this.updateCartCount();
        this.showToast(`${product.name} added to cart`, 'success');
        return true;
    }

    async removeFromCart(productId) {
        if (this._isLoggedIn()) {
            const data = await this._api('api/cart/remove_from_cart.php', {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    this._body({ product_id: productId }),
            });
            if (!data.success) { this.showToast('Could not remove item', 'error'); return false; }
        }

        const index = this.cart.findIndex(i => i.id === productId);
        if (index === -1) return false;

        const removed = this.cart.splice(index, 1)[0];
        this._lsSet('luxora_cart', this.cart);
        this.updateCartCount();
        if (document.getElementById('cartItems')) this.displayCartItems();
        this.showToast(`${removed.name} removed from cart`, 'info');
        return true;
    }

    async updateQuantity(productId, newQuantity) {
        if (newQuantity < 1) return this.removeFromCart(productId);

        const item = this.cart.find(i => i.id === productId);
        if (!item) return false;

        if (this._isLoggedIn()) {
            const data = await this._api('api/cart/update_cart.php', {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    this._body({ product_id: productId, quantity: newQuantity }),
            });

            if (data.removed) {

                this.cart.splice(this.cart.findIndex(i => i.id === productId), 1);
                this._lsSet('luxora_cart', this.cart);
                this.updateCartCount();
                if (document.getElementById('cartItems')) this.displayCartItems();
                return true;
            }

            if (!data.success) {
                this.showToast(data.message || 'Could not update quantity', 'error');
                return false;
            }
        } else {
            const product = productManager.getProductById(productId);
            if (product && newQuantity > product.stock) {
                this.showToast('Insufficient stock', 'error');
                return false;
            }
        }

        item.quantity = newQuantity;
        this._lsSet('luxora_cart', this.cart);
        this.updateCartCount();
        if (document.getElementById('cartItems')) this.displayCartItems();
        return true;
    }

    async clearCart() {
        if (this._isLoggedIn()) {
            await this._api('api/cart/clear_cart.php', {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    this._body(),
            });
        }
        this.cart = [];
        this._lsSet('luxora_cart', []);
        this.updateCartCount();
        this.showToast('Cart cleared', 'info');
    }

    getCartTotal() {
        return this.cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    }

    getCartCount() {
        return this.cart.reduce((sum, i) => sum + i.quantity, 0);
    }

    async addToWishlist(productId) {
        const product = productManager.getProductById(productId);
        if (!product) { this.showToast('Product not found', 'error'); return false; }

        if (this.wishlist.find(i => i.id === productId)) {
            this.showToast('Already in wishlist', 'warning');
            return false;
        }

        if (this._isLoggedIn()) {
            const data = await this._api('api/wishlist/add_to_wishlist.php', {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    this._body({ product_id: productId }),
            });

            if (data.already_exists) { this.showToast('Already in wishlist', 'warning'); return false; }
            if (!data.success)       { this.showToast(data.message || 'Could not add to wishlist', 'error'); return false; }
        }

        this.wishlist.push({
            id: product.id, name: product.name, brand: product.brand,
            price: product.price, image: product.image, rating: product.rating,
            stock: product.stock,
        });
        this._lsSet('luxora_wishlist', this.wishlist);
        this.updateWishlistCount();
        this.showToast(`${product.name} added to wishlist`, 'success');
        return true;
    }

    async removeFromWishlist(productId) {
        if (this._isLoggedIn()) {
            const data = await this._api('api/wishlist/remove_from_wishlist.php', {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    this._body({ product_id: productId }),
            });
            if (!data.success) { this.showToast('Could not remove item', 'error'); return false; }
        }

        const index = this.wishlist.findIndex(i => i.id === productId);
        if (index === -1) return false;

        const removed = this.wishlist.splice(index, 1)[0];
        this._lsSet('luxora_wishlist', this.wishlist);
        this.updateWishlistCount();
        if (document.getElementById('wishlistItems')) this.displayWishlistItems();
        this.showToast(`${removed.name} removed from wishlist`, 'info');
        return true;
    }

    async moveToCart(productId) {
        if (await this.addToCart(productId)) {
            await this.removeFromWishlist(productId);
        }
    }

    isInWishlist(productId) {
        return this.wishlist.some(i => i.id === productId);
    }

    getWishlistCount() {
        return this.wishlist.length;
    }

    updateCartCount() {
        const count = this.getCartCount();
        document.querySelectorAll('.cart-count, #cartCount').forEach(el => {
            el.textContent    = count;
            el.style.display  = count > 0 ? 'inline-block' : 'none';
        });
    }

    updateWishlistCount() {
        const count = this.getWishlistCount();
        document.querySelectorAll('.wishlist-count, #wishlistCount').forEach(el => {
            el.textContent    = count;
            el.style.display  = count > 0 ? 'inline-block' : 'none';
        });
    }

    displayCartItems() {
        const container = document.getElementById('cartItems');
        if (!container) return;

        if (this.cart.length === 0) {
            container.innerHTML = `
                <div class="text-center py-5">
                    <i class="fas fa-shopping-cart fa-4x text-muted mb-3"></i>
                    <h3>Your cart is empty</h3>
                    <p class="text-muted">Add some products to get started!</p>
                    <a href="products.html" class="btn btn-dark">Continue Shopping</a>
                </div>`;
            this.updateCartSummary();
            return;
        }

        container.innerHTML = this.cart.map(item => this.generateCartItemHTML(item)).join('');
        this.updateCartSummary();
    }

    generateCartItemHTML(item) {

        const product  = productManager.getProductById(item.id);
        const stock    = item.stock !== undefined ? item.stock : (product ? product.stock : 99);
        const inStock  = stock > 0;

        return `
            <div class="cart-item">
                <div class="row align-items-center">
                    <div class="col-md-2">
                        <img src="${item.image}" alt="${item.name}" class="img-fluid rounded">
                    </div>
                    <div class="col-md-3">
                        <h6 class="mb-1">${item.name}</h6>
                        <small class="text-muted">${item.brand}</small>
                    </div>
                    <div class="col-md-2">
                        <div class="input-group">
                            <button class="btn btn-outline-secondary btn-sm"
                                    onclick="cartManager.updateQuantity(${item.id}, ${item.quantity - 1})">
                                <i class="fas fa-minus"></i>
                            </button>
                            <input type="number" class="form-control form-control-sm text-center"
                                   value="${item.quantity}"
                                   onchange="cartManager.updateQuantity(${item.id}, parseInt(this.value))"
                                   min="1" max="${stock}">
                            <button class="btn btn-outline-secondary btn-sm"
                                    onclick="cartManager.updateQuantity(${item.id}, ${item.quantity + 1})">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                        ${!inStock ? '<small class="text-danger">Out of stock</small>' : ''}
                    </div>
                    <div class="col-md-2">
                        <strong>$${item.price.toFixed(2)}</strong>
                    </div>
                    <div class="col-md-2">
                        <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
                    </div>
                    <div class="col-md-1">
                        <button class="btn btn-outline-danger btn-sm"
                                onclick="cartManager.removeFromCart(${item.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>`;
    }

    updateCartSummary() {
        const container = document.getElementById('cartSummary');
        if (!container) return;

        const subtotal = this.getCartTotal();
        const shipping = subtotal > 0 ? (subtotal > 100 ? 0 : 10) : 0;
        const discount = subtotal > 500 ? subtotal * 0.1 : 0;
        const total    = subtotal + shipping - discount;

        container.innerHTML = `
            <div class="cart-summary">
                <h5 class="mb-4">Order Summary</h5>
                <div class="summary-row">
                    <span>Subtotal:</span>
                    <span>$${subtotal.toFixed(2)}</span>
                </div>
                <div class="summary-row">
                    <span>Shipping:</span>
                    <span>${shipping === 0 ? 'FREE' : '$' + shipping.toFixed(2)}</span>
                </div>
                ${discount > 0 ? `
                <div class="summary-row text-success">
                    <span>Discount (10%):</span>
                    <span>-$${discount.toFixed(2)}</span>
                </div>` : ''}
                <div class="summary-row total">
                    <span>Total:</span>
                    <span>$${total.toFixed(2)}</span>
                </div>
                <div class="mt-4">
                    <a href="products.html" class="btn btn-outline-dark w-100 mb-2">Continue Shopping</a>
                    <a href="checkout.html" class="btn btn-dark w-100 ${this.cart.length === 0 ? 'disabled' : ''}">
                        Proceed to Checkout
                    </a>
                </div>
                ${shipping > 0 ? '<p class="text-muted small mt-2">Free shipping on orders over $100</p>' : ''}
                ${discount > 0 ? '<p class="text-success small mt-2">10% discount applied on orders over $500</p>' : ''}
            </div>`;
    }

    displayWishlistItems() {
        const container = document.getElementById('wishlistItems');
        if (!container) return;

        if (this.wishlist.length === 0) {
            container.innerHTML = `
                <div class="wishlist-empty">
                    <i class="fas fa-heart fa-4x text-muted mb-3"></i>
                    <h3>Your wishlist is empty</h3>
                    <p class="text-muted">Add items you love to keep track of them!</p>
                    <a href="products.html" class="btn btn-dark">Browse Products</a>
                </div>`;
            return;
        }

        container.innerHTML = this.wishlist.map(item => this.generateWishlistItemHTML(item)).join('');
    }

    generateWishlistItemHTML(item) {
        const product = productManager.getProductById(item.id);
        const stock   = item.stock !== undefined ? item.stock : (product ? product.stock : 0);
        const inStock = stock > 0;

        return `
            <div class="wishlist-item">
                <div class="row align-items-center">
                    <div class="col-md-2">
                        <img src="${item.image}" alt="${item.name}" class="img-fluid rounded">
                    </div>
                    <div class="col-md-4">
                        <h6 class="mb-1">${item.name}</h6>
                        <small class="text-muted">${item.brand}</small>
                        <div class="product-rating mt-1">
                            ${typeof productDisplay !== 'undefined' ? productDisplay.generateStars(item.rating) : ''}
                            <small class="text-muted">(${item.rating})</small>
                        </div>
                    </div>
                    <div class="col-md-2">
                        <strong>$${item.price.toFixed(2)}</strong>
                    </div>
                    <div class="col-md-2">
                        <button class="btn btn-dark btn-sm ${!inStock ? 'disabled' : ''}"
                                onclick="cartManager.moveToCart(${item.id})" ${!inStock ? 'disabled' : ''}>
                            <i class="fas fa-shopping-cart me-1"></i>Add to Cart
                        </button>
                    </div>
                    <div class="col-md-2">
                        <button class="btn btn-outline-danger btn-sm"
                                onclick="cartManager.removeFromWishlist(${item.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>`;
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer') || this.createToastContainer();
        const id = 'toast-' + Date.now();

        container.insertAdjacentHTML('beforeend', `
            <div id="${id}" class="toast align-items-center text-white bg-${this.getToastColor(type)} border-0" role="alert">
                <div class="d-flex">
                    <div class="toast-body">${message}</div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
                </div>
            </div>`);

        const el    = document.getElementById(id);
        const toast = new bootstrap.Toast(el, { autohide: true, delay: 3000 });
        toast.show();
        el.addEventListener('hidden.bs.toast', () => el.remove());
    }

    getToastColor(type) {
        return { success: 'success', error: 'danger', warning: 'warning', info: 'info' }[type] || 'info';
    }

    createToastContainer() {
        const c = document.createElement('div');
        c.id        = 'toastContainer';
        c.className = 'toast-container';
        document.body.appendChild(c);
        return c;
    }

    processCheckout(orderData) {
        const subtotal = this.getCartTotal();
        const shipping = subtotal > 100 ? 0 : 10;
        const discount = subtotal > 500 ? subtotal * 0.1 : 0;

        const order = {
            id:       'ORD-' + Date.now(),
            date:     new Date().toISOString(),
            items:    [...this.cart],
            subtotal,
            shipping,
            discount,
            total:    subtotal + shipping - discount,
            customer: orderData,
            status:   'pending',
        };

        const orders = JSON.parse(localStorage.getItem('luxora_orders') || '[]');
        orders.push(order);
        localStorage.setItem('luxora_orders', JSON.stringify(orders));

        this.clearCart();
        return order;
    }
}

const cartManager = new CartManager();

function addToCart(productId, quantity = 1) { cartManager.addToCart(productId, quantity); }
function removeFromCart(productId)           { cartManager.removeFromCart(productId); }
function updateQuantity(productId, qty)      { cartManager.updateQuantity(productId, qty); }
function addToWishlist(productId)            { cartManager.addToWishlist(productId); }
function removeFromWishlist(productId)       { cartManager.removeFromWishlist(productId); }

document.addEventListener('DOMContentLoaded', async function () {

    cartManager.updateCartCount();
    cartManager.updateWishlistCount();

    if (typeof authManager !== 'undefined' && authManager.isLoggedIn()) {
        await cartManager.init();
    } else {

        if (document.getElementById('cartItems'))     cartManager.displayCartItems();
        if (document.getElementById('wishlistItems')) cartManager.displayWishlistItems();
    }

    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            cartManager.showToast(`Thank you for subscribing with ${email}!`, 'success');
            this.reset();
        });
    }
});
