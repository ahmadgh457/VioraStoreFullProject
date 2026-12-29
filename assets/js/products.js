
const products = [
    {
        id: 1,
        name: "Luxury Leather Handbag",
        brand: "Royal Luxe",
        category: "bags",
        price: 899.99,
        oldPrice: 1299.99,
        image: "assets/images/bag.webp",
        rating: 4.5,
        reviews: 234,
        description: "Exquisite genuine leather handbag crafted with precision and elegance. Perfect for any occasion.",
        stock: 15,
        featured: true,
        badge: "Sale"
    },
    {
        id: 2,
        name: "Diamond Elite Watch",
        brand: "Diamond Elite",
        category: "watches",
        price: 2499.99,
        oldPrice: null,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=500&fit=crop",
        rating: 5,
        reviews: 189,
        description: "Swiss-made luxury timepiece with diamond accents and genuine leather strap.",
        stock: 8,
        featured: true,
        badge: "New"
    },
    {
        id: 3,
        name: "Premium Leather Wallet",
        brand: "Stellar Style",
        category: "wallets",
        price: 199.99,
        oldPrice: 299.99,
        image: "assets/images/leather.webp",
        rating: 4.3,
        reviews: 156,
        description: "Handcrafted leather wallet with multiple card slots and RFID protection.",
        stock: 25,
        featured: false,
        badge: "Sale"
    },
    {
        id: 4,
        name: "Designer Sunglasses",
        brand: "Premium Love",
        category: "sunglasses",
        price: 349.99,
        oldPrice: null,
        image: "assets/images/sunglass.webp",
        rating: 4.7,
        reviews: 312,
        description: "UV protection designer sunglasses with polarized lenses and premium frame.",
        stock: 18,
        featured: true,
        badge: null
    },
    {
        id: 5,
        name: "Classic Tote Bag",
        brand: "Royal Luxe",
        category: "bags",
        price: 599.99,
        oldPrice: null,
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=500&fit=crop",
        rating: 4.6,
        reviews: 278,
        description: "Spacious and elegant tote bag perfect for work and weekend outings.",
        stock: 12,
        featured: false,
        badge: null
    },
    {
        id: 6,
        name: "Smart Watch Pro",
        brand: "Diamond Elite",
        category: "watches",
        price: 1899.99,
        oldPrice: 2299.99,
        image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&h=500&fit=crop",
        rating: 4.4,
        reviews: 423,
        description: "Advanced smartwatch with health tracking, GPS, and premium materials.",
        stock: 20,
        featured: true,
        badge: "Sale"
    },
    {
        id: 7,
        name: "Minimalist Wallet",
        brand: "Stellar Style",
        category: "wallets",
        price: 149.99,
        oldPrice: null,
        image: "assets/images/card.jpg",
        rating: 4.2,
        reviews: 167,
        description: "Slim and minimalist wallet designed for modern lifestyle.",
        stock: 30,
        featured: false,
        badge: null
    },
    {
        id: 8,
        name: "Aviator Sunglasses",
        brand: "Premium Love",
        category: "sunglasses",
        price: 279.99,
        oldPrice: null,
        image: "https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?w=400&h=500&fit=crop",
        rating: 4.8,
        reviews: 289,
        description: "Classic aviator style with modern lens technology and premium materials.",
        stock: 22,
        featured: false,
        badge: null
    },
    {
        id: 9,
        name: "Crossbody Bag",
        brand: "Royal Luxe",
        category: "bags",
        price: 449.99,
        oldPrice: 599.99,
        image: "assets/images/bag2.webp",
        rating: 4.5,
        reviews: 198,
        description: "Stylish crossbody bag with adjustable strap and secure compartments.",
        stock: 16,
        featured: false,
        badge: "Sale"
    },
    {
        id: 10,
        name: "Chronograph Watch",
        brand: "Diamond Elite",
        category: "watches",
        price: 3299.99,
        oldPrice: null,
        image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=400&h=500&fit=crop",
        rating: 4.9,
        reviews: 145,
        description: "Professional chronograph watch with precise movement and elegant design.",
        stock: 6,
        featured: true,
        badge: "Limited"
    },
    {
        id: 11,
        name: "Travel Wallet Set",
        brand: "Stellar Style",
        category: "wallets",
        price: 249.99,
        oldPrice: null,
        image: "assets/images/wallet2.jpg",
        rating: 4.6,
        reviews: 234,
        description: "Complete travel wallet set with passport holder and card organizer.",
        stock: 14,
        featured: false,
        badge: null
    },
    {
        id: 12,
        name: "Round Sunglasses",
        brand: "Premium Love",
        category: "sunglasses",
        price: 199.99,
        oldPrice: 299.99,
        image: "assets/images/sun.webp",
        rating: 4.3,
        reviews: 178,
        description: "Vintage-inspired round sunglasses with modern UV protection.",
        stock: 28,
        featured: false,
        badge: "Sale"
    },
    {
        id: 13,
        name: "Clutch Evening Bag",
        brand: "Royal Luxe",
        category: "bags",
        price: 799.99,
        oldPrice: null,
        image: "assets/images/silver.jpg",
        rating: 4.7,
        reviews: 267,
        description: "Elegant evening clutch perfect for special occasions and formal events.",
        stock: 10,
        featured: true,
        badge: "New"
    },
    {
        id: 14,
        name: "Diving Watch",
        brand: "Diamond Elite",
        category: "watches",
        price: 1599.99,
        oldPrice: 1999.99,
        image: "assets/images/diving.webp",
        rating: 4.8,
        reviews: 356,
        description: "Professional diving watch with water resistance and luminous display.",
        stock: 9,
        featured: false,
        badge: "Sale"
    },
    {
        id: 15,
        name: "Business Card Holder",
        brand: "Stellar Style",
        category: "wallets",
        price: 89.99,
        oldPrice: null,
        image: "https://picsum.photos/seed/business-card-holder/400/500.jpg",
        rating: 4.1,
        reviews: 123,
        description: "Professional business card holder crafted from premium leather.",
        stock: 35,
        id: 16,
        name: "Sport Sunglasses",
        brand: "Premium Love",
        category: "sunglasses",
        price: 159.99,
        oldPrice: null,
        image: "assets/images/gl.jpg",
        rating: 4.4,
        reviews: 289,
        description: "High-performance sport sunglasses designed for active lifestyles.",
        stock: 24,
        featured: false,
        badge: null
    },
    {
        id: 17,
        name: "Luxury Backpack",
        brand: "Royal Luxe",
        category: "bags",
        price: 699.99,
        oldPrice: 899.99,
        image: "assets/images/back.webp",
        rating: 4.6,
        reviews: 189,
        description: "Premium leather backpack with multiple compartments and laptop sleeve.",
        stock: 18,
        featured: true,
        badge: "Sale"
    },
    {
        id: 18,
        name: "Classic Leather Belt",
        brand: "Stellar Style",
        category: "accessories",
        price: 129.99,
        oldPrice: null,
        image: "https://picsum.photos/seed/leather-belt/400/500.jpg",
        rating: 4.4,
        reviews: 145,
        description: "Genuine leather belt with classic buckle design.",
        stock: 42,
        featured: false,
        badge: null
    },
    {
        id: 20,
        name: "Silk Scarf",
        brand: "Royal Luxe",
        category: "accessories",
        price: 189.99,
        oldPrice: null,
        image: "assets/images/silk.webp",
        rating: 4.3,
        reviews: 98,
        description: "Silk designer scarf with elegant patterns and premium finish.",
        stock: 31,
        featured: false,
        badge: null
    },
    {
        id: 21,
        name: "Premium Sunglasses Case",
        brand: "Premium Love",
        category: "accessories",
        price: 49.99,
        oldPrice: null,
        image: "assets/images/pr.jpg",
        rating: 4.5,
        reviews: 156,
        description: "Hard shell sunglasses case with velvet lining.",
        stock: 58,
        featured: false,
        badge: null
    },
    {
        id: 22,
        name: "Leather Gloves",
        brand: "Stellar Style",
        category: "accessories",
        price: 159.99,
        oldPrice: null,
        image: "https://picsum.photos/seed/leather-gloves/400/500.jpg",
        rating: 4.6,
        reviews: 87,
        description: "Premium leather gloves with touchscreen compatibility.",
        stock: 25,
        featured: false,
        badge: "New"
    },
    {
        id: 23,
        name: "Luxury Pen Set",
        brand: "Diamond Elite",
        category: "accessories",
        price: 299.99,
        oldPrice: null,
        image: "https://picsum.photos/seed/luxury-pen-set/400/500.jpg",
        rating: 4.8,
        reviews: 134,
        description: "Executive pen set with premium materials and elegant case.",
        stock: 15,
        featured: true,
        badge: "Limited"
    },
    {
        id: 24,
        name: "Canvas Tote Bag",
        brand: "Royal Luxe",
        category: "bags",
        price: 179.99,
        oldPrice: null,
        image: "assets/images/canvas.webp",
        rating: 4.2,
        reviews: 203,
        description: "Eco-friendly canvas tote bag with leather accents.",
        stock: 38,
        featured: false,
        badge: null
    },
    {
        id: 25,
        name: "Sports Watch",
        brand: "Diamond Elite",
        category: "watches",
        price: 799.99,
        oldPrice: 999.99,
        image: "assets/images/sport.webp",
        rating: 4.5,
        reviews: 178,
        description: "Durable sports watch with multiple fitness features.",
        stock: 19,
        featured: false,
        badge: "Sale"
    },
    {
        id: 26,
        name: "Evening Clutch",
        brand: "Royal Luxe",
        category: "bags",
        price: 549.99,
        oldPrice: null,
        image: "assets/images/baggg2.jpg",
        rating: 4.7,
        reviews: 145,
        description: "Elegant evening clutch with crystal details.",
        stock: 12,
        featured: true,
        badge: "New"
    },
    {
        id: 29,
        name: "Custom Leather Belt",
        brand: "Royal Luxe",
        category: "accessories",
        price: 159.99,
        oldPrice: null,
        image: "assets/images/belt.webp",
        rating: 4.6,
        reviews: 145,
        description: "Premium leather belt with classic buckle design.",
        stock: 42,
        featured: false,
        badge: null
    },
    {
        id: 31,
        name: "Premium Leather Jacket",
        brand: "Royal Luxe",
        category: "accessories",
        price: 299.99,
        oldPrice: null,
        image: "assets/images/leather2",
        rating: 4.7,
        reviews: 198,
        description: "Premium leather jacket with modern styling and comfort.",
        stock: 25,
        featured: true,
        badge: "New"
    },
    {
        id: 32,
        name: "Custom Accessory",
        brand: "Premium Love",
        category: "accessories",
        price: 199.99,
        oldPrice: null,
        image: "assets/images/photo3",
        rating: 4.5,
        reviews: 167,
        description: "Custom fashion accessory with premium materials.",
        stock: 30,
        featured: false,
        badge: null
    },
    {
        id: 33,
        name: "Royal Diamond Ring",
        brand: "Diamond Elite",
        category: "rings",
        price: 3499.99,
        oldPrice: 4299.99,
        image: "assets/images/goood.avif",
        rating: 5.0,
        reviews: 89,
        description: "Exquisite diamond ring with brilliant cut stones and platinum setting.",
        stock: 12,
        featured: true,
        badge: "Limited"
    },
    {
        id: 34,
        name: "Elegant Sapphire Ring",
        brand: "Royal Luxe",
        category: "rings",
        price: 2199.99,
        oldPrice: null,
        image: "assets/images/blue.webp",
        rating: 4.8,
        reviews: 156,
        description: "Stunning sapphire ring with 18k gold band and intricate detailing.",
        stock: 18,
        featured: false,
        badge: "New"
    },
    {
        id: 35,
        name: "Classic Emerald Ring",
        brand: "Premium Love",
        category: "rings",
        price: 1899.99,
        oldPrice: 2399.99,
        image: "assets/images/ring.webp",
        rating: 4.7,
        reviews: 134,
        description: "Timeless emerald ring with vintage-inspired design and modern craftsmanship.",
        stock: 15,
        featured: true,
        badge: "Sale"
    },
    {
        id: 36,
        name: "Luxury Ruby Ring",
        brand: "Diamond Elite",
        category: "rings",
        price: 2799.99,
        oldPrice: null,
        image: "assets/images/red.webp",
        rating: 4.9,
        reviews: 201,
        description: "Passionate ruby ring with diamond accents and rose gold setting.",
        stock: 10,
        featured: false,
        badge: null
    },
    {
        id: 37,
        name: "Pearl Elegance Ring",
        brand: "Royal Luxe",
        category: "rings",
        price: 1599.99,
        oldPrice: null,
        image: "assets/images/white.jpg",
        rating: 4.6,
        reviews: 178,
        description: "Sophisticated pearl ring with delicate gold band and timeless appeal.",
        stock: 22,
        featured: false,
        badge: null
    },
    {
        id: 38,
        name: "Diamond Drop Earrings",
        brand: "Diamond Elite",
        category: "earrings",
        price: 1899.99,
        oldPrice: 2499.99,
        image: "assets/images/diamond.webp",
        rating: 4.9,
        reviews: 234,
        description: "Elegant diamond drop earrings with secure clasps and brilliant sparkle.",
        stock: 16,
        featured: true,
        badge: "Limited"
    },
    {
        id: 39,
        name: "Gold Hoop Earrings",
        brand: "Royal Luxe",
        category: "earrings",
        price: 899.99,
        oldPrice: null,
        image: "assets/images/g.webp",
        rating: 4.7,
        reviews: 312,
        description: "Classic gold hoop earrings with modern twist and comfortable fit.",
        stock: 35,
        featured: false,
        badge: "Popular"
    },
    {
        id: 40,
        name: "Pearl Stud Earrings",
        brand: "Premium Love",
        category: "earrings",
        price: 699.99,
        oldPrice: 899.99,
        image: "assets/images/wh.jpg",
        rating: 4.8,
        reviews: 267,
        description: "Timeless pearl stud earrings perfect for any occasion.",
        stock: 28,
        featured: true,
        badge: "Sale"
    },
    {
        id: 41,
        name: "Sapphire Chandelier Earrings",
        brand: "Diamond Elite",
        category: "earrings",
        price: 2299.99,
        oldPrice: null,
        image: "assets/images/bl.webp",
        rating: 5.0,
        reviews: 145,
        description: "Luxurious sapphire chandelier earrings with intricate detailing.",
        stock: 8,
        featured: false,
        badge: "Exclusive"
    },
    {
        id: 42,
        name: "Rose Gold Earrings",
        brand: "Royal Luxe",
        category: "earrings",
        price: 1299.99,
        oldPrice: null,
        image: "assets/images/rose.webp",
        rating: 4.6,
        reviews: 189,
        description: "Elegant rose gold earrings with contemporary design and lasting beauty.",
        stock: 20,
        featured: false,
        badge: null
    },
    {
        id: 43,
        name: "Diamond Tennis Necklace",
        brand: "Diamond Elite",
        category: "necklaces",
        price: 4999.99,
        oldPrice: 6499.99,
        image: "assets/images/nec.avif",
        rating: 5.0,
        reviews: 98,
        description: "Stunning diamond tennis necklace with flawless stones and platinum chain.",
        stock: 6,
        featured: true,
        badge: "Limited"
    },
    {
        id: 44,
        name: "Elegant Gold Necklace",
        brand: "Royal Luxe",
        category: "necklaces",
        price: 1799.99,
        oldPrice: null,
        image: "assets/images/neck.webp",
        rating: 4.8,
        reviews: 223,
        description: "Sophisticated gold necklace with timeless design and perfect craftsmanship.",
        stock: 18,
        featured: false,
        badge: "New"
    },
    {
        id: 45,
        name: "Pearl Pendant Necklace",
        brand: "Premium Love",
        category: "necklaces",
        price: 1299.99,
        oldPrice: 1599.99,
        image: "assets/images/ni.png",
        rating: 4.7,
        reviews: 178,
        description: "Classic pearl pendant necklace with elegant chain and secure clasp.",
        stock: 24,
        featured: true,
        badge: "Sale"
    },
    {
        id: 46,
        name: "Sapphire Statement Necklace",
        brand: "Diamond Elite",
        category: "necklaces",
        price: 3299.99,
        oldPrice: null,
        image: "assets/images/sa.jpg",
        rating: 4.9,
        reviews: 156,
        description: "Bold sapphire statement necklace with diamond accents and luxury appeal.",
        stock: 10,
        featured: false,
        badge: "Exclusive"
    },
    {
        id: 47,
        name: "Vintage Ruby Necklace",
        brand: "Royal Luxe",
        category: "necklaces",
        price: 2499.99,
        oldPrice: 2999.99,
        image: "assets/images/vin.jpg",
        rating: 4.8,
        reviews: 201,
        description: "Vintage-inspired ruby necklace with intricate gold work and timeless beauty.",
        stock: 12,
        featured: false,
        badge: "Popular"
    }
];

class ProductManager {
    constructor() {
        this.products = this.loadProducts();
        this.filteredProducts = this.products.filter(product => product.category !== 'accessories');
    }

    loadProducts() {
        const storedProducts = localStorage.getItem('luxora_products');
        if (storedProducts) {
            return JSON.parse(storedProducts);
        }
        localStorage.setItem('luxora_products', JSON.stringify(products));
        return products;
    }

    refreshProductImages() {
        const productImages = document.querySelectorAll('.product-card img');
        productImages.forEach(img => {
            const timestamp = new Date().getTime();
            img.src = img.src.includes('?') ?
                img.src.split('?')[0] + '?t=' + timestamp :
                img.src + '?t=' + timestamp;
        });
    }

    saveProducts() {
        localStorage.setItem('luxora_products', JSON.stringify(this.products));
    }

    getAllProducts() {
        return this.products;
    }

    getProductById(id) {
        return this.products.find(product => product.id === parseInt(id));
    }

    getFeaturedProducts() {
        return this.products.filter(product => product.featured && product.category !== 'accessories');
    }

    getProductsByCategory(category) {
        return this.products.filter(product => product.category === category && product.category !== 'accessories');
    }

    getProductsByBrand(brand) {
        return this.products.filter(product => product.brand === brand);
    }

    searchProducts(query) {
        const searchTerm = query.toLowerCase();
        return this.products.filter(product =>
            product.category !== 'accessories' && (
                product.name.toLowerCase().includes(searchTerm) ||
                product.brand.toLowerCase().includes(searchTerm) ||
                product.category.toLowerCase().includes(searchTerm) ||
                product.description.toLowerCase().includes(searchTerm)
            )
        );
    }

    filterProducts(filters) {
        let filtered = [...this.products];

        filtered = filtered.filter(product => product.category !== 'accessories');

        if (filters.category && filters.category !== 'all') {
            filtered = filtered.filter(product => product.category === filters.category);
        }

        if (filters.brand && filters.brand !== 'all') {
            filtered = filtered.filter(product => product.brand === filters.brand);
        }

        if (filters.minPrice) {
            filtered = filtered.filter(product => product.price >= filters.minPrice);
        }

        if (filters.maxPrice) {
            filtered = filtered.filter(product => product.price <= filters.maxPrice);
        }

        if (filters.rating && filters.rating > 0) {
            filtered = filtered.filter(product => product.rating >= filters.rating);
        }

        this.filteredProducts = filtered;
        return filtered;
    }

    sortProducts(sortBy) {
        const sorted = [...this.filteredProducts];

        switch (sortBy) {
            case 'name-asc':
                sorted.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'name-desc':
                sorted.sort((a, b) => b.name.localeCompare(a.name));
                break;
            case 'price-asc':
                sorted.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
                sorted.sort((a, b) => b.price - a.price);
                break;
            case 'rating':
                sorted.sort((a, b) => b.rating - a.rating);
                break;
            case 'newest':
                sorted.sort((a, b) => b.id - a.id);
                break;
            default:
                break;
        }

        this.filteredProducts = sorted;
        return sorted;
    }

    addProduct(product) {
        const newProduct = {
            id: Math.max(...this.products.map(p => p.id)) + 1,
            ...product,
            rating: 0,
            reviews: 0,
            featured: false,
            badge: "New"
        };
        this.products.push(newProduct);
        this.saveProducts();
        return newProduct;
    }

    updateProduct(id, updates) {
        const index = this.products.findIndex(product => product.id === parseInt(id));
        if (index !== -1) {
            this.products[index] = { ...this.products[index], ...updates };
            this.saveProducts();
            return this.products[index];
        }
        return null;
    }

    deleteProduct(id) {
        const index = this.products.findIndex(product => product.id === parseInt(id));
        if (index !== -1) {
            const deleted = this.products.splice(index, 1)[0];
            this.saveProducts();
            return deleted;
        }
        return null;
    }

    getCategories() {
        const allCategories = [...new Set(this.products.map(product => product.category))];
        return allCategories.filter(category => category !== 'accessories');
    }

    getBrands() {
        return [...new Set(this.products.map(product => product.brand))];
    }

    getPriceRange() {
        const prices = this.products.map(product => product.price);
        return {
            min: Math.min(...prices),
            max: Math.max(...prices)
        };
    }
}

class ProductDisplay {
    constructor(productManager) {
        this.productManager = productManager;
    }

    generateProductCard(product) {
        const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

        return `
            <div class="col-md-4 col-lg-3 mb-4">
                <div class="card product-card h-100">
                    ${product.badge ? `<div class="product-badge">${product.badge}</div>` : ''}
                    <img src="${product.image}" class="card-img-top" alt="${product.name}"
                       onerror="this.onerror=null; this.src='assets/images/placeholder.jpg';"
                       onerror="console.log('Image failed to load:', '${product.image}');">
                    <div class="card-body d-flex flex-column">
                        <h6 class="text-muted mb-1">${product.brand}</h6>
                        <h5 class="card-title">${product.name}</h5>
                        <div class="product-rating mb-2">
                            ${this.generateStars(product.rating)}
                            <small class="text-muted">(${product.reviews})</small>
                        </div>
                        <div class="price-section mb-3">
                            ${product.oldPrice ? `<span class="old-price">$${product.oldPrice.toFixed(2)}</span>` : ''}
                            <span class="current-price">$${product.price.toFixed(2)}</span>
                            ${discount > 0 ? `<span class="badge bg-danger ms-2">${discount}% OFF</span>` : ''}
                        </div>
                        <div class="product-actions mt-auto">
                            <button class="btn btn-dark btn-sm w-100 mb-2" onclick="cartManager.addToCart(${product.id})">
                                <i class="fas fa-shopping-cart me-1"></i> Add to Cart
                            </button>
                            <button class="btn btn-outline-dark btn-sm w-100 mb-2" onclick="viewProductDetails(${product.id})">
                                <i class="fas fa-eye me-1"></i> View Details
                            </button>
                            <button class="btn btn-outline-danger btn-sm w-100" onclick="cartManager.addToWishlist(${product.id})">
                                <i class="fas fa-heart me-1"></i> Wishlist
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    generateStars(rating) {
        let stars = '';
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;

        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star text-warning"></i>';
        }

        if (hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt text-warning"></i>';
        }

        const emptyStars = 5 - Math.ceil(rating);
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star text-warning"></i>';
        }

        return stars;
    }

    displayFeaturedProducts() {
        const container = document.getElementById('featuredProducts');
        if (!container) return;

        const featuredProducts = this.productManager.getFeaturedProducts();
        const html = featuredProducts.slice(0, 8).map(product => this.generateProductCard(product)).join('');
        container.innerHTML = html;
    }

    displayProducts(products = null) {
        const container = document.getElementById('productsContainer');
        if (!container) return;

        const productsToDisplay = products || this.productManager.filteredProducts;

        if (productsToDisplay.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center py-5">
                    <h3>No products found</h3>
                    <p class="text-muted">Try adjusting your filters or search terms</p>
                </div>
            `;
            return;
        }

        const html = productsToDisplay.map(product => this.generateProductCard(product)).join('');
        container.innerHTML = html;

        setTimeout(() => {
            this.productManager.refreshProductImages();
        }, 100);
    }

    displayProductDetails(productId) {
        const product = this.productManager.getProductById(productId);
        if (!product) return;

        const container = document.getElementById('productDetails');
        if (!container) return;

        const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

        const html = `
            <div class="row">
                <div class="col-lg-6">
                    <div class="product-gallery">
                        <img src="${product.image}" id="mainImage" class="img-fluid rounded mb-3" alt="${product.name}">
                        <div class="d-flex gap-2">
                            ${this.generateThumbnails(product)}
                        </div>
                    </div>
                </div>
                <div class="col-lg-6">
                    <h6 class="text-muted mb-2">${product.brand}</h6>
                    <h2 class="mb-3">${product.name}</h2>
                    <div class="product-rating mb-3">
                        ${this.generateStars(product.rating)}
                        <span class="text-muted">(${product.reviews} reviews)</span>
                    </div>
                    <div class="price-section mb-3">
                        ${product.oldPrice ? `<span class="old-price me-2">$${product.oldPrice.toFixed(2)}</span>` : ''}
                        <span class="current-price fs-3">$${product.price.toFixed(2)}</span>
                        ${discount > 0 ? `<span class="badge bg-danger ms-2">${discount}% OFF</span>` : ''}
                    </div>
                    <p class="mb-4">${product.description}</p>
                    <div class="mb-4">
                        <span class="badge ${product.stock > 0 ? 'bg-success' : 'bg-danger'}">
                            ${product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                        </span>
                    </div>
                    <div class="quantity-selector mb-4">
                        <label class="form-label">Quantity:</label>
                        <div class="d-flex align-items-center">
                            <button class="quantity-btn" onclick="decreaseQuantity()">-</button>
                            <input type="number" id="quantity" class="quantity-input" value="1" min="1" max="${product.stock}">
                            <button class="quantity-btn" onclick="increaseQuantity()">+</button>
                        </div>
                    </div>
                    <div class="d-flex gap-3 mb-4">
                        <button class="btn btn-dark btn-lg flex-fill" onclick="cartManager.addToCart(${product.id}, document.getElementById('quantity').value)">
                            <i class="fas fa-shopping-cart me-2"></i>Add to Cart
                        </button>
                        <button class="btn btn-outline-danger btn-lg" onclick="cartManager.addToWishlist(${product.id})">
                            <i class="fas fa-heart"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = html;
    }

    generateThumbnails(product) {
        const thumbnails = [
            product.image,
            product.image.replace('fit=crop', 'fit=crop&sat=0.8'),
            product.image.replace('fit=crop', 'fit=crop&sat=1.2')
        ];

        return thumbnails.map((thumb, index) => `
            <img src="${thumb}" class="thumbnail ${index === 0 ? 'active' : ''}" onclick="changeMainImage('${thumb}', this)" alt="Thumbnail ${index + 1}">
        `).join('');
    }
}

const productManager = new ProductManager();
const productDisplay = new ProductDisplay(productManager);

function viewProductDetails(productId) {
    window.location.href = `product-details.html?id=${productId}`;
}

function changeMainImage(imageSrc, thumbnail) {
    document.getElementById('mainImage').src = imageSrc;
    document.querySelectorAll('.thumbnail').forEach(thumb => thumb.classList.remove('active'));
    thumbnail.classList.add('active');
}

function increaseQuantity() {
    const input = document.getElementById('quantity');
    const max = parseInt(input.max);
    if (parseInt(input.value) < max) {
        input.value = parseInt(input.value) + 1;
    }
}

function decreaseQuantity() {
    const input = document.getElementById('quantity');
    if (parseInt(input.value) > 1) {
        input.value = parseInt(input.value) - 1;
    }
}

function applyAllFilters() {
    const categoryFilter = document.getElementById('categoryFilter');
    const brandFilter    = document.getElementById('brandFilter');
    const priceMin       = document.getElementById('priceMin');
    const priceMax       = document.getElementById('priceMax');
    const ratingInput    = document.querySelector('input[name="rating"]:checked');
    const sortSelect     = document.getElementById('sortSelect');
    const productCount   = document.getElementById('productCount');

    const filters = {
        category: categoryFilter ? categoryFilter.value : 'all',
        brand:    brandFilter    ? brandFilter.value    : 'all',
        minPrice: priceMin && priceMin.value ? parseFloat(priceMin.value) : null,
        maxPrice: priceMax && priceMax.value ? parseFloat(priceMax.value) : null,
        rating:   ratingInput ? parseFloat(ratingInput.value) : 0
    };

    productManager.filterProducts(filters);

    const sorted = sortSelect
        ? productManager.sortProducts(sortSelect.value)
        : productManager.filteredProducts;

    productDisplay.displayProducts(sorted);

    if (productCount) {
        productCount.textContent = `Showing ${sorted.length} products`;
    }
}

function normalizeApiProduct(p) {
    return {
        id:          parseInt(p.id)              || 0,
        name:        p.name                      || '',
        brand:       p.brand                     || '',
        price:       parseFloat(p.price)         || 0,
        oldPrice:    (p.old_price != null && p.old_price !== '') ? parseFloat(p.old_price) : null,
        image:       p.image                     || '',
        rating:      parseFloat(p.rating)        || 0,
        reviews:     parseInt(p.review_count)    || 0,
        description: p.description               || '',
        stock:       parseInt(p.stock)           || 0,
        featured:    p.featured == 1 || p.featured === true,
        badge:       p.badge                     || '',

        category:    p.category_slug             || p.category || '',
        created_at:  p.created_at                || '',

        category_name: p.category               || '',
        category_slug: p.category_slug          || '',
    };
}

document.addEventListener('DOMContentLoaded', async function () {

    try {
        const apiResp = await fetch('api/products/get_products.php');
        const apiData = await apiResp.json();
        if (apiData.success && Array.isArray(apiData.products) && apiData.products.length > 0) {
            const apiProducts = apiData.products.map(normalizeApiProduct);
            productManager.products        = apiProducts;
            productManager.filteredProducts = apiProducts.filter(p => p.category !== 'accessories');
            localStorage.setItem('luxora_products', JSON.stringify(apiProducts));
            console.log('[Viora] Products loaded from MySQL:', apiProducts.length);
        } else {
            console.warn('[Viora] API returned no products — using localStorage fallback.');
        }
    } catch (err) {
        console.warn('[Viora] Products API unavailable — using localStorage fallback.', err);
    }

    if (document.getElementById('featuredProducts')) {
        productDisplay.displayFeaturedProducts();
    }

    if (document.getElementById('productsContainer')) {

        productDisplay.displayProducts();
        const productCount = document.getElementById('productCount');
        if (productCount) {
            productCount.textContent = `Showing ${productManager.products.length} products`;
        }

        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            const categories = productManager.getCategories();
            categoryFilter.innerHTML = '<option value="all">All Categories</option>';
            categories.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat;
                option.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
                categoryFilter.appendChild(option);
            });
        }

        const brandFilter = document.getElementById('brandFilter');
        if (brandFilter) {
            const brands = productManager.getBrands();
            brandFilter.innerHTML = '<option value="all">All Brands</option>';
            brands.forEach(brand => {
                const option = document.createElement('option');
                option.value = brand;
                option.textContent = brand;
                brandFilter.appendChild(option);
            });
        }

        const urlParams = new URLSearchParams(window.location.search);
        const urlCategory = urlParams.get('category');
        if (urlCategory && categoryFilter) {

            if (urlCategory === 'accessories') {
                categoryFilter.value = 'all';

                const newUrl = window.location.pathname;
                window.history.replaceState({}, '', newUrl);
            } else {
                categoryFilter.value = urlCategory;
                applyAllFilters();
            }
        }

        const applyBtn = document.getElementById('applyFilters');
        if (applyBtn) {
            applyBtn.addEventListener('click', applyAllFilters);
        }

        const clearBtn = document.getElementById('clearFilters');
        if (clearBtn) {
            clearBtn.addEventListener('click', function () {
                if (categoryFilter) categoryFilter.value = 'all';
                if (brandFilter)    brandFilter.value    = 'all';

                const priceMin = document.getElementById('priceMin');
                const priceMax = document.getElementById('priceMax');
                if (priceMin) priceMin.value = '';
                if (priceMax) priceMax.value = '';

                document.querySelectorAll('input[name="rating"]').forEach(r => r.checked = false);

                productManager.filteredProducts = [...productManager.products];
                productDisplay.displayProducts();

                if (productCount) {
                    productCount.textContent = `Showing ${productManager.products.length} products`;
                }
            });
        }

        const sortSelect = document.getElementById('sortSelect');
        if (sortSelect) {
            sortSelect.addEventListener('change', function () {
                const sorted = productManager.sortProducts(this.value);
                productDisplay.displayProducts(sorted);
            });
        }

        const searchForm = document.getElementById('searchForm');
        if (searchForm) {

            const searchInput = document.getElementById('searchInput');
            if (searchInput) {
                let searchTimeout;
                searchInput.addEventListener('input', function(e) {
                    clearTimeout(searchTimeout);
                    searchTimeout = setTimeout(() => {
                        const query = e.target.value.trim();
                        performLiveSearch(query);
                    }, 300);
                });
            }

            searchForm.addEventListener('submit', function (e) {
                e.preventDefault();
                const query = searchInput ? searchInput.value.trim() : '';
                performLiveSearch(query);
            });
        }

        function performLiveSearch(query) {
            if (query) {
                const results = productManager.searchProducts(query);
                productManager.filteredProducts = results;
                productDisplay.displayProducts(results);
                if (productCount) {
                    productCount.textContent = `Showing ${results.length} products`;
                }
            } else {

                productManager.filteredProducts = [...productManager.products];
                productDisplay.displayProducts();
                if (productCount) {
                    productCount.textContent = `Showing ${productManager.products.length} products`;
                }
            }
        }
    }

    if (document.getElementById('productDetails')) {
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id');
        if (productId) {

            try {
                const pResp = await fetch(`api/products/get_product.php?id=${encodeURIComponent(productId)}`);
                const pData = await pResp.json();
                if (pData.success && pData.product) {
                    const fresh = normalizeApiProduct(pData.product);
                    const idx = productManager.products.findIndex(p => p.id === fresh.id);
                    if (idx !== -1) {
                        productManager.products[idx] = fresh;
                    } else {
                        productManager.products.push(fresh);
                    }
                    console.log('[Viora] Product detail loaded from API:', fresh.id, fresh.name);
                }
            } catch (err) {
                console.warn('[Viora] Product detail API unavailable — using loaded data.', err);
            }
            productDisplay.displayProductDetails(productId);
        }
    }
});
