# Viora Store

Viora is a multi-page accessories storefront with a separate administration dashboard. Shoppers can browse the catalog, save items and place orders. Store administrators can maintain inventory, manage orders and review sales trends.

The included catalog contains 43 products in 8 categories. The setup script creates empty account and transaction tables. Use fictional details for local testing. Checkout records payment information and status for demonstration purposes and does not charge cards.

## Features

- Search products, filter by category, brand, price and rating, and sort the results.
- View product details, read reviews and submit ratings.
- Register and sign in, keep a guest cart and wishlist in browser storage, and use database-backed lists when signed in.
- Place orders, check stock, save item prices at purchase and view order history. The order API writes the order and its items, updates inventory and clears the cart in a database transaction.
- Submit contact messages and manage their read status in the admin inbox.
- Create, edit and delete products, upload images, manage customer accounts and update order status.
- Explore revenue, order status and category sales with charts. Update the administrator profile, avatar and password.

## Architecture

HTML pages use shared JavaScript and inline scripts to call same-origin PHP endpoints with Fetch. The endpoints return JSON and use MySQLi to query an InnoDB database. Image uploads use multipart form data. PHP sessions hold login state, and password handling uses PHP’s password hashing and verification functions. Some client-side demo data and browser storage remain in the frontend.

| Layer | Technologies |
| --- | --- |
| Interface | HTML, CSS, JavaScript, Bootstrap 5.3, Font Awesome 6.4 |
| Browser libraries | jQuery 3.6, Chart.js, Google Fonts |
| Server | PHP, sessions, MySQLi with mysqlnd, mbstring, Fileinfo |
| Storage | MySQL-compatible SQL, InnoDB, utf8mb4, browser localStorage |

## Project structure

~~~text
index.html              Storefront entry point
products.html           Catalog and filters
product-details.html    Product information and reviews
cart.html, checkout.html, orders.html, wishlist.html
admin-*.html            Admin sign-in, dashboard and management pages
assets/css/             Shared styles
assets/js/              Store, product, cart and admin scripts
assets/images/          Original images and team portraits
assets/videos/          Homepage video
api/auth/               Customer registration, login and logout
api/products/           Product queries and reviews
api/cart/, api/wishlist/  Saved selections and quantities
api/orders/             Order creation, history and details
api/contact/            Contact form submission
api/admin/              Admin sessions, reports, orders, messages and profile
api/admin/products/     Catalog management and image uploads
api/admin/users/        Customer account management
config/db.example.php   Local connection template
database/setup.sql      Ten tables, indexes, foreign keys and catalog data
~~~

## Local setup

Use PHP 8.2+ with the extensions above and a local MySQL 8 or compatible MariaDB server. The browser needs internet access for CDN libraries, fonts and remote image URLs. There is no frontend build step.

1. Clone the repository, or open the project directory if you already have a copy.

   ~~~sh
   git clone https://github.com/ahmadgh457/VioraStoreFullProject.git
   cd VioraStoreFullProject
   ~~~

2. Use a fresh database instance without an existing viora_store database. From the project directory, run the following in a MySQL client with schema creation privileges. You can also import the file in phpMyAdmin.

   ~~~sql
   SOURCE database/setup.sql;
   ~~~

3. Copy config/db.example.php to config/db.php. On Windows PowerShell, use the command below. Set DB_HOST, DB_USER, DB_PASS and DB_NAME in the copy to match your local database account. Use a dedicated account with read/write access to viora_store. The existing PHP code also issues CREATE and ALTER statements for some tables.

   ~~~powershell
   Copy-Item config/db.example.php config/db.php
   ~~~

4. Start the development server from the project directory.

   ~~~sh
   php -S 127.0.0.1:8000
   ~~~

5. Open [the storefront](http://127.0.0.1:8000/index.html). Register a test customer, sign in, add a product and try cash on delivery. Check the resulting order in [order history](http://127.0.0.1:8000/orders.html).

### Optional administrator setup

There is no seeded administrator. Generate a password hash locally with PHP. Enter a unique test password at the prompt. Input is visible in the terminal.

~~~sh
php -r "echo password_hash(trim(fgets(STDIN)), PASSWORD_DEFAULT), PHP_EOL;"
~~~

Replace HASH_FROM_PHP with the entire output hash and run the insert in your local database client. Sign in at [admin-login.html](http://127.0.0.1:8000/admin-login.html) using the email below and the password you entered.

~~~sql
INSERT INTO viora_store.admins (name, email, password)
VALUES ('Local Admin', 'admin@example.test', 'HASH_FROM_PHP');
~~~

### Media

The project includes all 41 original local images and the homepage video at assets/videos/nice.mp4. Keep their filenames and paths unchanged. The two original uploads are included. New runtime uploads are ignored by Git. Give PHP write access to assets/images/admin/ and assets/images/products/ to enable uploads. Some pages and catalog entries also use external Unsplash and Picsum URLs. Media rights remain with their respective owners.

## Current limitations

The original JavaScript includes image paths for assets/images/leather2, assets/images/photo3 and assets/images/placeholder.jpg that have no exact file in the source folder. Those references are preserved and may show missing images. The database uses leather2.jpg for the leather jacket. CDN and external image availability also affect rendering.

Full PHP and database runtime testing is outstanding.

This is a local demonstration project. GitHub Pages cannot execute its PHP endpoints. Before accepting real customer data, enforce session ownership throughout the customer APIs, connect customer sign-out to server-side session termination, review cross-site request protection and output escaping, and integrate a payment provider with server-side confirmation. Some customer endpoints currently accept a user ID from the request when no session exists. Keep credentials, exports and backups outside public web access.
