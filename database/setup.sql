CREATE DATABASE IF NOT EXISTS viora_store CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE viora_store;

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

CREATE TABLE `admins` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `first_name` varchar(100) DEFAULT NULL,
  `last_name` varchar(100) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `bio` text DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cart` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `added_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `categories` (`id`, `name`, `slug`) VALUES
(1, 'Bags', 'bags'),
(2, 'Watches', 'watches'),
(3, 'Wallets', 'wallets'),
(4, 'Sunglasses', 'sunglasses'),
(5, 'Accessories', 'accessories'),
(6, 'Rings', 'rings'),
(7, 'Earrings', 'earrings'),
(8, 'Necklaces', 'necklaces');

CREATE TABLE `contact_messages` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `subject` varchar(200) DEFAULT NULL,
  `message` text NOT NULL,
  `newsletter` tinyint(1) DEFAULT 0,
  `is_read` tinyint(1) DEFAULT 0,
  `submitted_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `payment_method` varchar(50) DEFAULT 'cash_on_delivery',
  `payment_last4` varchar(4) DEFAULT NULL,
  `payment_status` varchar(30) NOT NULL DEFAULT 'pending',
  `total_amount` decimal(10,2) NOT NULL,
  `status` varchar(30) DEFAULT 'pending',
  `order_date` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `order_items` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `price_at_purchase` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `name` varchar(200) NOT NULL,
  `brand` varchar(100) NOT NULL,
  `category_id` int(11) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `old_price` decimal(10,2) DEFAULT NULL,
  `image` varchar(500) NOT NULL,
  `rating` decimal(3,1) DEFAULT 0.0,
  `review_count` int(11) DEFAULT 0,
  `description` text DEFAULT NULL,
  `stock` int(11) DEFAULT 0,
  `featured` tinyint(1) DEFAULT 0,
  `badge` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `products` (`id`, `name`, `brand`, `category_id`, `price`, `old_price`, `image`, `rating`, `review_count`, `description`, `stock`, `featured`, `badge`, `created_at`) VALUES
(1, 'Luxury Leather Handbag', 'Royal Luxe', 1, 899.99, 1299.99, 'assets/images/bag.webp', 5.0, 1, 'Exquisite genuine leather handbag crafted with precision and elegance. Perfect for any occasion.', 14, 1, 'Sale', '2026-05-13 14:56:40'),
(2, 'Diamond Elite Watch', 'Diamond Elite', 2, 2499.99, NULL, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=500&fit=crop', 5.0, 189, 'Swiss-made luxury timepiece with diamond accents and genuine leather strap.', 6, 1, 'New', '2026-05-13 14:56:40'),
(3, 'Premium Leather Wallet', 'Stellar Style', 3, 199.99, 299.99, 'assets/images/leather.webp', 4.3, 156, 'Handcrafted leather wallet with multiple card slots and RFID protection.', 23, 0, 'Sale', '2026-05-13 14:56:40'),
(4, 'Designer Sunglasses', 'Premium Love', 4, 349.99, NULL, 'assets/images/sunglass.webp', 4.7, 312, 'UV protection designer sunglasses with polarized lenses and premium frame.', 18, 1, NULL, '2026-05-13 14:56:40'),
(5, 'Classic Tote Bag', 'Royal Luxe', 1, 599.99, NULL, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=500&fit=crop', 4.6, 278, 'Spacious and elegant tote bag perfect for work and weekend outings.', 12, 0, NULL, '2026-05-13 14:56:40'),
(6, 'Smart Watch Pro', 'Diamond Elite', 2, 1899.99, 2299.99, 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&h=500&fit=crop', 4.4, 423, 'Advanced smartwatch with health tracking, GPS, and premium materials.', 20, 1, 'Sale', '2026-05-13 14:56:40'),
(7, 'Minimalist Wallet', 'Stellar Style', 3, 149.99, NULL, 'assets/images/card.jpg', 4.2, 167, 'Slim and minimalist wallet designed for modern lifestyle.', 30, 0, NULL, '2026-05-13 14:56:40'),
(8, 'Aviator Sunglasses', 'Premium Love', 4, 279.99, NULL, 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?w=400&h=500&fit=crop', 4.8, 289, 'Classic aviator style with modern lens technology and premium materials.', 21, 0, NULL, '2026-05-13 14:56:40'),
(9, 'Crossbody Bag', 'Royal Luxe', 1, 449.99, 599.99, 'assets/images/bag2.webp', 4.5, 198, 'Stylish crossbody bag with adjustable strap and secure compartments.', 16, 0, 'Sale', '2026-05-13 14:56:40'),
(10, 'Chronograph Watch', 'Diamond Elite', 2, 3299.99, NULL, 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=400&h=500&fit=crop', 4.9, 145, 'Professional chronograph watch with precise movement and elegant design.', 6, 1, 'Limited', '2026-05-13 14:56:40'),
(11, 'Travel Wallet Set', 'Stellar Style', 3, 249.99, NULL, 'assets/images/wallet2.jpg', 4.6, 234, 'Complete travel wallet set with passport holder and card organizer.', 14, 0, NULL, '2026-05-13 14:56:40'),
(12, 'Round Sunglasses', 'Premium Love', 4, 199.99, 299.99, 'assets/images/sun.webp', 4.3, 178, 'Vintage-inspired round sunglasses with modern UV protection.', 27, 0, 'Sale', '2026-05-13 14:56:40'),
(13, 'Clutch Evening Bag', 'Royal Luxe', 1, 799.99, NULL, 'assets/images/silver.jpg', 4.7, 267, 'Elegant evening clutch perfect for special occasions and formal events.', 10, 1, 'New', '2026-05-13 14:56:40'),
(14, 'Diving Watch', 'Diamond Elite', 2, 1599.99, 1999.99, 'assets/images/diving.webp', 4.8, 356, 'Professional diving watch with water resistance and luminous display.', 9, 0, 'Sale', '2026-05-13 14:56:40'),
(15, 'Business Card Holder', 'Stellar Style', 3, 89.99, NULL, 'https://picsum.photos/seed/business-card-holder/400/500.jpg', 4.1, 123, 'Professional business card holder crafted from premium leather.', 35, 0, NULL, '2026-05-13 14:56:40'),
(16, 'Sport Sunglasses', 'Premium Love', 4, 159.99, NULL, 'assets/images/gl.jpg', 4.4, 289, 'High-performance sport sunglasses designed for active lifestyles.', 24, 0, NULL, '2026-05-13 14:56:40'),
(17, 'Luxury Backpack', 'Royal Luxe', 1, 699.99, 899.99, 'assets/images/back.webp', 4.6, 189, 'Premium leather backpack with multiple compartments and laptop sleeve.', 18, 1, 'Sale', '2026-05-13 14:56:40'),
(18, 'Classic Leather Belt', 'Stellar Style', 5, 129.99, NULL, 'https://picsum.photos/seed/leather-belt/400/500.jpg', 4.4, 145, 'Genuine leather belt with classic buckle design.', 42, 0, NULL, '2026-05-13 14:56:40'),
(20, 'Silk Scarf', 'Royal Luxe', 5, 189.99, NULL, 'assets/images/silk.webp', 4.3, 98, 'Silk designer scarf with elegant patterns and premium finish.', 31, 0, NULL, '2026-05-13 14:56:40'),
(21, 'Premium Sunglasses Case', 'Premium Love', 5, 49.99, NULL, 'assets/images/pr.jpg', 4.5, 156, 'Hard shell sunglasses case with velvet lining.', 58, 0, NULL, '2026-05-13 14:56:40'),
(22, 'Leather Gloves', 'Stellar Style', 5, 159.99, NULL, 'https://picsum.photos/seed/leather-gloves/400/500.jpg', 4.6, 87, 'Premium leather gloves with touchscreen compatibility.', 25, 0, 'New', '2026-05-13 14:56:40'),
(23, 'Luxury Pen Set', 'Diamond Elite', 5, 299.99, NULL, 'https://picsum.photos/seed/luxury-pen-set/400/500.jpg', 4.8, 134, 'Executive pen set with premium materials and elegant case.', 15, 1, 'Limited', '2026-05-13 14:56:40'),
(24, 'Canvas Tote Bag', 'Royal Luxe', 1, 179.99, NULL, 'assets/images/canvas.webp', 4.2, 203, 'Eco-friendly canvas tote bag with leather accents.', 38, 0, NULL, '2026-05-13 14:56:40'),
(25, 'Sports Watch', 'Diamond Elite', 2, 799.99, 999.99, 'assets/images/sport.webp', 4.5, 178, 'Durable sports watch with multiple fitness features.', 19, 0, 'Sale', '2026-05-13 14:56:40'),
(26, 'Evening Clutch', 'Royal Luxe', 1, 549.99, NULL, 'assets/images/baggg2.jpg', 4.7, 145, 'Elegant evening clutch with crystal details.', 12, 1, 'New', '2026-05-13 14:56:40'),
(29, 'Custom Leather Belt', 'Royal Luxe', 5, 159.99, NULL, 'assets/images/belt.webp', 4.6, 145, 'Premium leather belt with classic buckle design.', 42, 0, NULL, '2026-05-13 14:56:40'),
(31, 'Premium Leather Jacket', 'Royal Luxe', 5, 299.99, NULL, 'assets/images/leather2.jpg', 4.7, 198, 'Premium leather jacket with modern styling and comfort.', 25, 1, 'New', '2026-05-13 14:56:40'),
(32, 'Custom Accessory', 'Premium Love', 5, 199.99, NULL, 'assets/images/pr.jpg', 4.5, 167, 'Custom fashion accessory with premium materials.', 30, 0, NULL, '2026-05-13 14:56:40'),
(33, 'Royal Diamond Ring', 'Diamond Elite', 6, 3499.99, 4299.99, 'assets/images/goood.avif', 5.0, 89, 'Exquisite diamond ring with brilliant cut stones and platinum setting.', 12, 1, 'Limited', '2026-05-13 14:56:40'),
(34, 'Elegant Sapphire Ring', 'Royal Luxe', 6, 2199.99, NULL, 'assets/images/blue.webp', 4.8, 156, 'Stunning sapphire ring with 18k gold band and intricate detailing.', 18, 0, 'New', '2026-05-13 14:56:40'),
(35, 'Classic Emerald Ring', 'Premium Love', 6, 1899.99, 2399.99, 'assets/images/ring.webp', 4.7, 134, 'Timeless emerald ring with vintage-inspired design and modern craftsmanship.', 14, 1, 'Sale', '2026-05-13 14:56:40'),
(36, 'Luxury Ruby Ring', 'Diamond Elite', 6, 2799.99, NULL, 'assets/images/red.webp', 4.9, 201, 'Passionate ruby ring with diamond accents and rose gold setting.', 9, 0, NULL, '2026-05-13 14:56:40'),
(37, 'Pearl Elegance Ring', 'Royal Luxe', 6, 1599.99, NULL, 'assets/images/white.jpg', 4.6, 178, 'Sophisticated pearl ring with delicate gold band and timeless appeal.', 22, 0, NULL, '2026-05-13 14:56:40'),
(38, 'Diamond Drop Earrings', 'Diamond Elite', 7, 1899.99, 2499.99, 'assets/images/diamond.webp', 4.9, 234, 'Elegant diamond drop earrings with secure clasps and brilliant sparkle.', 16, 1, 'Limited', '2026-05-13 14:56:40'),
(39, 'Gold Hoop Earrings', 'Royal Luxe', 7, 899.99, NULL, 'assets/images/g.webp', 4.7, 312, 'Classic gold hoop earrings with modern twist and comfortable fit.', 35, 0, 'Popular', '2026-05-13 14:56:40'),
(40, 'Pearl Stud Earrings', 'Premium Love', 7, 699.99, 899.99, 'assets/images/wh.jpg', 4.8, 267, 'Timeless pearl stud earrings perfect for any occasion.', 28, 1, 'Sale', '2026-05-13 14:56:40'),
(41, 'Sapphire Chandelier Earrings', 'Diamond Elite', 7, 2299.99, NULL, 'assets/images/bl.webp', 5.0, 145, 'Luxurious sapphire chandelier earrings with intricate detailing.', 8, 0, 'Exclusive', '2026-05-13 14:56:40'),
(42, 'Rose Gold Earrings', 'Royal Luxe', 7, 1299.99, NULL, 'assets/images/rose.webp', 4.6, 189, 'Elegant rose gold earrings with contemporary design and lasting beauty.', 20, 0, NULL, '2026-05-13 14:56:40'),
(43, 'Diamond Tennis Necklace', 'Diamond Elite', 8, 4999.99, 6499.99, 'assets/images/nec.avif', 5.0, 98, 'Stunning diamond tennis necklace with flawless stones and platinum chain.', 6, 1, 'Limited', '2026-05-13 14:56:40'),
(44, 'Elegant Gold Necklace', 'Royal Luxe', 8, 1799.99, NULL, 'assets/images/neck.webp', 4.8, 223, 'Sophisticated gold necklace with timeless design and perfect craftsmanship.', 18, 0, 'New', '2026-05-13 14:56:40'),
(45, 'Pearl Pendant Necklace', 'Premium Love', 8, 1299.99, 1599.99, 'assets/images/ni.png', 4.7, 178, 'Classic pearl pendant necklace with elegant chain and secure clasp.', 24, 1, 'Sale', '2026-05-13 14:56:40'),
(46, 'Sapphire Statement Necklace', 'Diamond Elite', 8, 3299.99, NULL, 'assets/images/sa.jpg', 4.9, 156, 'Bold sapphire statement necklace with diamond accents and luxury appeal.', 10, 0, 'Exclusive', '2026-05-13 14:56:40'),
(47, 'Vintage Ruby Necklace', 'Royal Luxe', 8, 2499.99, 2999.99, 'assets/images/vin.jpg', 4.8, 201, 'Vintage-inspired ruby necklace with intricate gold work and timeless beauty.', 10, 0, '', '2026-05-13 14:56:40');

CREATE TABLE `reviews` (
  `id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `rating` tinyint(4) NOT NULL CHECK (`rating` between 1 and 5),
  `review` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `role` varchar(20) NOT NULL DEFAULT 'customer',
  `status` varchar(20) NOT NULL DEFAULT 'active'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `wishlist` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `added_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE `admins`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

ALTER TABLE `cart`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_cart_item` (`user_id`,`product_id`),
  ADD KEY `product_id` (`product_id`);

ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`);

ALTER TABLE `contact_messages`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `product_id` (`product_id`);

ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `category_id` (`category_id`);

ALTER TABLE `reviews`
  ADD PRIMARY KEY (`id`),
  ADD KEY `product_id` (`product_id`),
  ADD KEY `user_id` (`user_id`);

ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

ALTER TABLE `wishlist`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_wishlist_item` (`user_id`,`product_id`),
  ADD KEY `product_id` (`product_id`);

ALTER TABLE `admins`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `cart`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `contact_messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `order_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `reviews`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `wishlist`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `cart`
  ADD CONSTRAINT `cart_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `cart_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE;

ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`);

ALTER TABLE `products`
  ADD CONSTRAINT `products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`);

ALTER TABLE `reviews`
  ADD CONSTRAINT `reviews_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reviews_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

ALTER TABLE `wishlist`
  ADD CONSTRAINT `wishlist_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `wishlist_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE;

COMMIT;
