
class AuthManager {
    constructor() {
        this.currentUser = this.loadCurrentUser();
    }

    loadCurrentUser() {
        const user = localStorage.getItem('luxora_current_user');
        return user ? JSON.parse(user) : null;
    }

    saveCurrentUser(user) {
        if (user) {
            localStorage.setItem('luxora_current_user', JSON.stringify(user));
        } else {
            localStorage.removeItem('luxora_current_user');
        }
        this.currentUser = user;
    }

    login(email, password) {
        const users = JSON.parse(localStorage.getItem('luxora_users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            this.saveCurrentUser(user);
            return { success: true, user };
        }
        return { success: false, message: 'Invalid email or password' };
    }

    register(userData) {
        const users = JSON.parse(localStorage.getItem('luxora_users') || '[]');

        if (users.find(u => u.email === userData.email)) {
            return { success: false, message: 'Email already registered' };
        }

        const newUser = {
            id: Date.now(),
            ...userData,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem('luxora_users', JSON.stringify(users));

        return { success: true, user: newUser };
    }

    logout() {
        this.saveCurrentUser(null);
        window.location.href = 'index.html';
    }

    isLoggedIn() {
        return this.currentUser !== null;
    }

    getCurrentUser() {
        return this.currentUser;
    }
}

const authManager = new AuthManager();

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^[\d\s\-\+\(\)]+$/;
    return re.test(phone) && phone.length >= 10;
}

function validatePassword(password) {
    return password.length >= 6;
}

function showError(inputId, message) {
    const input = document.getElementById(inputId);
    const errorDiv = input.nextElementSibling;

    clearError(inputId);

    const error = document.createElement('div');
    error.className = 'error-message text-danger small mt-1 fade-in-up';
    error.textContent = message;
    input.parentNode.insertBefore(error, input.nextSibling);

    input.classList.add('is-invalid');
    input.classList.add('shake');

    setTimeout(() => {
        input.classList.remove('shake');
    }, 500);
}

function clearError(inputId) {
    const input = document.getElementById(inputId);
    const errorDiv = input.nextElementSibling;

    if (errorDiv && errorDiv.classList.contains('error-message')) {
        errorDiv.remove();
    }

    input.classList.remove('is-invalid');
}

function clearAllErrors() {
    document.querySelectorAll('.is-invalid').forEach(input => {
        input.classList.remove('is-invalid');
    });
    document.querySelectorAll('.error-message').forEach(error => {
        error.remove();
    });
}

async function handleLogin(event) {
    event.preventDefault();
    clearAllErrors();

    const email    = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    let isValid = true;
    if (!validateEmail(email)) {
        showError('email', 'Please enter a valid email address');
        isValid = false;
    }
    if (!password) {
        showError('password', 'Please enter your password');
        isValid = false;
    }
    if (!isValid) return;

    const submitBtn    = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status"></span>Signing in...';
    submitBtn.disabled  = true;

    try {
        const response = await fetch('api/auth/login.php', {
            method:      'POST',
            headers:     { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body:        JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (data.success) {

            authManager.saveCurrentUser({
                id:       data.user.id,
                fullName: data.user.name,
                email:    data.user.email,
                phone:    data.user.phone
            });
            cartManager.showToast('Login successful! Welcome back, ' + data.user.name + '.', 'success');
            setTimeout(() => { window.location.href = 'index.html'; }, 1500);
        } else {
            if (data.errors) {
                if (data.errors.email)    showError('email',    data.errors.email);
                if (data.errors.password) showError('password', data.errors.password);
            } else {
                showError('email', data.message || 'Incorrect email or password.');
            }
            submitBtn.innerHTML = originalText;
            submitBtn.disabled  = false;
        }
    } catch (err) {
        showError('email', 'Cannot reach server. Make sure XAMPP is running.');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled  = false;
    }
}

async function handleRegister(event) {
    event.preventDefault();
    clearAllErrors();

    console.log('[Viora] handleRegister (PHP) fired');

    const name            = document.getElementById('fullName').value.trim();
    const email           = document.getElementById('email').value.trim();
    const phone           = document.getElementById('phone').value.trim();
    const password        = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const agreeTermsEl    = document.getElementById('agreeTerms');

    let isValid = true;

    if (!name || name.length < 2) {
        showError('fullName', 'Please enter your full name');
        isValid = false;
    }
    if (!validateEmail(email)) {
        showError('email', 'Please enter a valid email address');
        isValid = false;
    }
    if (!validatePassword(password)) {
        showError('password', 'Password must be at least 6 characters');
        isValid = false;
    }
    if (password !== confirmPassword) {
        showError('confirmPassword', 'Passwords do not match');
        isValid = false;
    }
    if (!validatePhone(phone)) {
        showError('phone', 'Please enter a valid phone number');
        isValid = false;
    }
    if (agreeTermsEl && !agreeTermsEl.checked) {
        cartManager.showToast('You must agree to the Terms and Conditions.', 'warning');
        isValid = false;
    }
    if (!isValid) return;

    const submitBtn    = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status"></span>Creating account...';
    submitBtn.disabled  = true;

    try {
        const response = await fetch('api/auth/register.php', {
            method:      'POST',
            headers:     { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body:        JSON.stringify({ name, email, phone, password })
        });

        console.log('[Viora] register.php HTTP status:', response.status);
        const data = await response.json();
        console.log('[Viora] register.php response:', data);

        if (data.success) {
            cartManager.showToast('Account created! Redirecting to login...', 'success');
            event.target.reset();
            setTimeout(() => { window.location.href = 'login.html'; }, 2000);
        } else if (data.errors) {
            if (data.errors.name)     showError('fullName', data.errors.name);
            if (data.errors.email)    showError('email',    data.errors.email);
            if (data.errors.phone)    showError('phone',    data.errors.phone);
            if (data.errors.password) showError('password', data.errors.password);
            submitBtn.innerHTML = originalText;
            submitBtn.disabled  = false;
        } else {
            cartManager.showToast(data.message || 'Registration failed. Please try again.', 'error');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled  = false;
        }
    } catch (err) {
        console.error('[Viora] fetch error:', err);
        cartManager.showToast('Cannot reach server. Make sure XAMPP is running.', 'error');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled  = false;
    }
}

function handleContact(event) {
    event.preventDefault();
    clearAllErrors();

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const message = document.getElementById('message').value;
    let isValid = true;

    if (!name || name.length < 2) {
        showError('name', 'Please enter your name');
        isValid = false;
    }

    if (!validateEmail(email)) {
        showError('email', 'Please enter a valid email address');
        isValid = false;
    }

    if (!message || message.length < 10) {
        showError('message', 'Please enter a message (at least 10 characters)');
        isValid = false;
    }

    if (isValid) {
        const submitBtn = event.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="spinner me-2"></span>Sending...';
        submitBtn.disabled = true;

        const subject = (document.getElementById('subject') ? document.getElementById('subject').value : '') || '';

        fetch('api/contact/submit_contact.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, subject, message })
        })
        .then(r => r.json())
        .then(data => {
            if (data.success) {
                cartManager.showToast('Message sent successfully! We\'ll get back to you soon.', 'success');
                event.target.reset();
            } else {

                const contacts = JSON.parse(localStorage.getItem('luxora_contacts') || '[]');
                contacts.push({ id: Date.now(), name, email, subject, message, date: new Date().toISOString() });
                localStorage.setItem('luxora_contacts', JSON.stringify(contacts));
                cartManager.showToast('Message saved locally (server unavailable).', 'warning');
                event.target.reset();
            }
        })
        .catch(() => {

            const contacts = JSON.parse(localStorage.getItem('luxora_contacts') || '[]');
            contacts.push({ id: Date.now(), name, email, subject, message, date: new Date().toISOString() });
            localStorage.setItem('luxora_contacts', JSON.stringify(contacts));
            cartManager.showToast('Message saved locally (server unavailable).', 'warning');
            event.target.reset();
        })
        .finally(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
    }
}

function updateAuthUI() {
    const loginLinks = document.querySelectorAll('.login-link');
    const userMenu = document.querySelector('.user-menu');

    if (authManager.isLoggedIn()) {
        const user = authManager.getCurrentUser();

        loginLinks.forEach(link => {
            if (link.href.includes('login.html')) {
                link.textContent = user.fullName;
                link.href = '#';
                link.onclick = (e) => {
                    e.preventDefault();
                    if (confirm('Do you want to logout?')) {
                        authManager.logout();
                    }
                };
            }
        });

        if (userMenu) {
            userMenu.innerHTML = `
                <div class="dropdown">
                    <button class="btn btn-link nav-link dropdown-toggle" type="button" id="userDropdown" data-bs-toggle="dropdown">
                        <i class="fas fa-user me-1"></i>${user.fullName}
                    </button>
                    <ul class="dropdown-menu">
                        <li><a class="dropdown-item" href="#" onclick="authManager.logout()">Logout</a></li>
                    </ul>
                </div>
            `;
        }
    }
}

function handleSearch(event) {
    event.preventDefault();
    const searchQuery = document.getElementById('searchInput').value.trim();

    if (searchQuery) {
        const searchBtn = event.target.querySelector('button[type="submit"]');
        const originalIcon = searchBtn.innerHTML;
        searchBtn.innerHTML = '<span class="spinner"></span>';
        searchBtn.disabled = true;

        setTimeout(() => {
            const searchResults = productManager.searchProducts(searchQuery);

            if (window.location.pathname.includes('products.html')) {
                productManager.filteredProducts = searchResults;
                productDisplay.displayProducts(searchResults);
            } else {
                window.location.href = `products.html?search=${encodeURIComponent(searchQuery)}`;
            }

            searchBtn.innerHTML = originalIcon;
            searchBtn.disabled = false;
        }, 500);
    }
}

function initializeFilters() {
    const categoryFilter = document.getElementById('categoryFilter');
    const brandFilter = document.getElementById('brandFilter');
    const priceMinFilter = document.getElementById('priceMin');
    const priceMaxFilter = document.getElementById('priceMax');
    const sortSelect = document.getElementById('sortSelect');
    const applyFiltersBtn = document.getElementById('applyFilters');
    const clearFiltersBtn = document.getElementById('clearFilters');

    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', function() {
                this.innerHTML = '<span class="spinner me-2"></span>Applying...';
            this.disabled = true;

            setTimeout(() => {
                const ratingFilter = document.querySelector('input[name="rating"]:checked');

                const filters = {
                    category: categoryFilter ? categoryFilter.value : 'all',
                    brand: brandFilter ? brandFilter.value : 'all',
                    minPrice: priceMinFilter ? parseFloat(priceMinFilter.value) || 0 : 0,
                    maxPrice: priceMaxFilter ? parseFloat(priceMaxFilter.value) || Infinity : Infinity,
                    rating: ratingFilter ? parseFloat(ratingFilter.value) : 0
                };

                productManager.filterProducts(filters);

                if (sortSelect) {
                    productManager.sortProducts(sortSelect.value);
                }

                productDisplay.displayProducts();

                const productCount = document.getElementById('productCount');
                if (productCount) {
                    const count = productManager.filteredProducts.length;
                    productCount.textContent = `Showing ${count} product${count !== 1 ? 's' : ''}`;
                }

                this.innerHTML = '<i class="fas fa-filter me-2"></i>Apply Filters';
                this.disabled = false;

                cartManager.showToast('Filters applied successfully', 'success');
            }, 500);
        });
    }

    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', function() {
            if (categoryFilter) categoryFilter.value = 'all';
            if (brandFilter) brandFilter.value = 'all';
            if (priceMinFilter) priceMinFilter.value = '';
            if (priceMaxFilter) priceMaxFilter.value = '';
            if (sortSelect) sortSelect.value = 'name-asc';

            const ratingFilterAll = document.querySelector('input[name="rating"][value="0"]');
            if (ratingFilterAll) {
                ratingFilterAll.checked = true;
            }

            productManager.filteredProducts = [...productManager.products];
            productDisplay.displayProducts();

            const productCount = document.getElementById('productCount');
            if (productCount) {
                const count = productManager.filteredProducts.length;
                productCount.textContent = `Showing all ${count} product${count !== 1 ? 's' : ''}`;
            }

            cartManager.showToast('Filters cleared', 'info');
        });
    }

    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            productManager.sortProducts(this.value);
            productDisplay.displayProducts();
        });
    }
}

function initializeNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;

        if (currentScroll > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        lastScroll = currentScroll;
    });
}

function initializeScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.card, .brand-card, .category-card, .stats-card, .auth-card');
    animatedElements.forEach(el => {
        observer.observe(el);
    });

    initializeCounters();
}

function initializeCounters() {
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-target'));
                const originalText = counter.textContent;
                const duration = 2000;
                const increment = target / (duration / 16);
                let current = 0;

                const updateCounter = () => {
                    current += increment;
                    if (current < target) {
                        counter.textContent = Math.ceil(current).toLocaleString() + '+';
                        requestAnimationFrame(updateCounter);
                    } else {

                        counter.textContent = originalText;
                    }
                };

                updateCounter();
                counterObserver.unobserve(counter);
            }
        });
    }, {
        threshold: 0.5,
        rootMargin: '0px 0px -100px 0px'
    });

    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach(counter => {

        counter.style.visibility = 'visible';
        counter.style.opacity = '1';

        counterObserver.observe(counter);
    });
}

function initializeSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offsetTop = target.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

function initializeMobileMenu() {
    const navbarToggler = document.querySelector('.navbar-toggler');
    const navbarCollapse = document.querySelector('.navbar-collapse');

    if (navbarToggler && navbarCollapse) {

        document.addEventListener('click', (e) => {
            if (!navbarCollapse.contains(e.target) && !navbarToggler.contains(e.target)) {
                if (navbarCollapse.classList.contains('show')) {
                    navbarCollapse.classList.remove('show');
                }
            }
        });

        const navLinks = navbarCollapse.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (navbarCollapse.classList.contains('show')) {
                    navbarCollapse.classList.remove('show');
                }
            });
        });
    }
}

function initializePage() {

    updateAuthUI();

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContact);
    }

    const searchForm = document.getElementById('searchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', handleSearch);
    }

    if (document.getElementById('productsContainer')) {
        initializeFilters();
        loadUrlParameters();

        populateFilterOptions();
    }

    initializeNavbarScroll();
    initializeScrollAnimations();
    initializeSmoothScrolling();
    initializeMobileMenu();

    document.querySelectorAll('form').forEach(form => {
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn && !submitBtn.hasAttribute('data-no-loading')) {
            form.addEventListener('submit', function() {
                if (!submitBtn.disabled) {
                    submitBtn.classList.add('btn-loading');
                }
            });
        }
    });
}

function loadUrlParameters() {
    console.log('[Viora] loadUrlParameters: URL params handled by products.js — no-op here.');
}

function populateFilterOptions() {
    const categoryFilter = document.getElementById('categoryFilter');
    const brandFilter = document.getElementById('brandFilter');

    if (categoryFilter) {
        const categories = productManager.getCategories();

        categoryFilter.innerHTML = '<option value="all">All Categories</option>';

        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
            categoryFilter.appendChild(option);
        });
    }

    if (brandFilter) {
        const brands = productManager.getBrands();
        console.log('Available brands:', brands);

        brandFilter.innerHTML = '<option value="all">All Brands</option>';

        brands.forEach(brand => {
            const option = document.createElement('option');
            option.value = brand;
            option.textContent = brand;
            brandFilter.appendChild(option);
        });

        console.log('Brand dropdown populated with', brands.length, 'brands');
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
        month: 'long',
        day: 'numeric'
    });
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
    .shake {
        animation: shake 0.5s ease-in-out;
    }

    .btn-loading {
        position: relative;
        pointer-events: none;
    }

    .btn-loading::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 16px;
        height: 16px;
        margin: -8px 0 0 -8px;
        border: 2px solid transparent;
        border-top-color: currentColor;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }
`;
document.head.appendChild(shakeStyle);

document.addEventListener('DOMContentLoaded', initializePage);

document.addEventListener('visibilitychange', function() {
    if (!document.hidden) {
        cartManager.updateCartCount();
        cartManager.updateWishlistCount();
    }
});

window.addEventListener('popstate', function() {
    if (document.getElementById('productsContainer')) {
        loadUrlParameters();
    }
});
