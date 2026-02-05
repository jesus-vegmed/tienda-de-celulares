-- MariaDB Database Schema for CellStore Pro (Full Consolidated)
-- Generated on 2026-02-05

CREATE DATABASE IF NOT EXISTS tienda_celulares;
USE tienda_celulares;

-- ============================================
-- 1. USERS
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 2. CATEGORIES
-- ============================================
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT
);

-- ============================================
-- 3. BRANDS
-- ============================================
CREATE TABLE IF NOT EXISTS brands (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- ============================================
-- 4. PRODUCTS (Full Config)
-- ============================================
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    screen VARCHAR(100),
    cpu VARCHAR(100),
    ram VARCHAR(50),
    storage VARCHAR(50),
    camera_main VARCHAR(100), -- specific column name from update
    camera_front VARCHAR(100),
    battery VARCHAR(50),
    os VARCHAR(50),
    connectivity TEXT,
    security VARCHAR(200),
    extras TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock INT DEFAULT 0,
    category_id INT,
    brand_id INT,
    image_url VARCHAR(255),
    is_liquidation BOOLEAN DEFAULT FALSE,
    discount_percentage INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE SET NULL
);

-- ============================================
-- 5. PRODUCT VARIANTS
-- ============================================
CREATE TABLE IF NOT EXISTS product_variants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    ram VARCHAR(20),
    storage VARCHAR(20),
    color_name VARCHAR(50),
    color_hex VARCHAR(7),
    additional_price DECIMAL(10, 2) DEFAULT 0,
    stock INT DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ============================================
-- 6. COUPONS (Advanced)
-- ============================================
CREATE TABLE IF NOT EXISTS coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    discount_percentage INT NOT NULL,
    limit_type ENUM('all', 'product', 'brand', 'category', 'price_range') DEFAULT 'all',
    limit_id INT NULL,
    min_price DECIMAL(10, 2) DEFAULT 0,
    max_price DECIMAL(10, 2) DEFAULT 999999.99,
    valid_until DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 7. USER ADDRESSES
-- ============================================
CREATE TABLE IF NOT EXISTS user_addresses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    full_name VARCHAR(100),
    address_line1 VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    zip_code VARCHAR(20),
    country VARCHAR(100) DEFAULT 'Mexico',
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- 8. USER PAYMENT METHODS (Digital Wallet)
-- ============================================
CREATE TABLE IF NOT EXISTS user_payment_methods (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    card_type VARCHAR(20) DEFAULT 'Visa',
    last_four VARCHAR(4) NOT NULL,
    expiry VARCHAR(7),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- 9. ORDERS
-- ============================================
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    total DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'completed', 'cancelled') DEFAULT 'pending',
    payment_method VARCHAR(50),
    card_last_four VARCHAR(4),
    address_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (address_id) REFERENCES user_addresses(id) ON DELETE SET NULL
);

-- ============================================
-- 10. ORDER ITEMS
-- ============================================
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT,
    product_id INT,
    quantity INT NOT NULL,
    price_at_time DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);

-- ============================================
-- 11. PRODUCT REVIEWS
-- ============================================
CREATE TABLE IF NOT EXISTS product_reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    verified_purchase BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- SEED DATA
-- ============================================

-- INITIAL CATEGORIES
INSERT IGNORE INTO categories (name, description) VALUES 
('Gama Alta', 'Celulares con las mejores prestaciones'),
('Gama Media', 'Equilibrio entre precio y rendimiento'),
('Gama Baja', 'Opciones económicas y funcionales'),
('Accesorios', 'Fundas, cables y cargadores');

-- INITIAL BRANDS
INSERT IGNORE INTO brands (name) VALUES 
('Apple'), ('Samsung'), ('Xiaomi'), ('Google'), ('Motorola');

-- INITIAL ADMIN (password: admin123 - used for setup, production uses hashed)
INSERT IGNORE INTO users (username, email, password, role) VALUES 
('admin', 'admin@cellstore.com', '$2y$10$x.I3kQoYFm9XG.Mv4wR0S.O3jQ1K5uVv8e.wVq/XgU0GqW.L5hU.', 'admin');

-- SAMPLE PRODUCTS
INSERT IGNORE INTO products (name, description, price, stock, category_id, brand_id, image_url, is_liquidation, discount_percentage) VALUES 
('iPhone 15 Pro Max', 'El iPhone mas potente con chip A17 Pro', 1499.00, 20, 1, 1, '/uploads/iphone15.jpg', FALSE, 0),
('Samsung S24 Ultra', 'Lo ultimo de Samsung con IA integrada', 1399.00, 15, 1, 2, '/uploads/s24.jpg', FALSE, 0),
('Xiaomi Redmi Note 13', 'El rey de la gama media', 350.00, 50, 2, 3, '/uploads/redmi13.jpg', FALSE, 0);

-- SAMPLE COUPONS
INSERT IGNORE INTO coupons (code, discount_percentage, valid_until) VALUES 
('BIENVENIDO10', 10, '2030-12-31'),
('SALE20', 20, '2030-12-31');

SELECT 'Database consolidated successfully!' as Status;
