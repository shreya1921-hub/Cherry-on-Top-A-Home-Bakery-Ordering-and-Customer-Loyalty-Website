
CREATE DATABASE IF NOT EXISTS cherry_on_top CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cherry_on_top;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  mobile VARCHAR(15) NOT NULL UNIQUE,
  email VARCHAR(190) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(60) NOT NULL,
  description TEXT,
  flavours JSON NOT NULL,
  sizes JSON NOT NULL,
  eggless BOOLEAN NOT NULL DEFAULT TRUE,
  image LONGTEXT NULL,
  INDEX idx_products_category(category),
  INDEX idx_products_name(name)
);

CREATE TABLE IF NOT EXISTS orders (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_mobile VARCHAR(15) NOT NULL,
  items JSON NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  advance_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  fulfilment ENUM('pickup','delivery') NOT NULL DEFAULT 'pickup',
  delivery_address TEXT,
  delivery_location JSON NULL,
  delivery_distance_km DECIMAL(8,2) NULL,
  estimated_delivery_charge DECIMAL(10,2) NULL,
  delivery_date DATE NULL,
  delivery_time VARCHAR(60),
  source VARCHAR(30) DEFAULT 'website',
  gift VARCHAR(120),
  payment_screenshot LONGTEXT,
  notes TEXT,
  upi_txn_id VARCHAR(40),
  status VARCHAR(40) NOT NULL DEFAULT 'awaiting_advance',
  advance_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  feedback_given BOOLEAN NOT NULL DEFAULT FALSE,
  stock_deducted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_order_upi_txn(upi_txn_id),
  INDEX idx_orders_mobile(customer_mobile),
  INDEX idx_orders_status(status),
  INDEX idx_orders_date(created_at)
);

CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT NOT NULL,
  product_id INT NULL,
  product_name VARCHAR(160) NOT NULL,
  size_label VARCHAR(60),
  flavour VARCHAR(80),
  quantity INT NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  customization JSON,
  FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS feedback (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT NULL,
  customer_mobile VARCHAR(15) NOT NULL,
  customer_name VARCHAR(120) NOT NULL,
  rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  photos JSON,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS spins (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  customer_mobile VARCHAR(15) NOT NULL,
  prize VARCHAR(120) NOT NULL,
  used BOOLEAN NOT NULL DEFAULT FALSE,
  order_id BIGINT NULL,
  FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS gallery_images (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  src LONGTEXT NOT NULL,
  alt VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS stock_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  unit VARCHAR(20) NOT NULL DEFAULT 'pcs',
  quantity DECIMAL(12,3) NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  reorder_level DECIMAL(12,3) NOT NULL DEFAULT 0,
  unit_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS product_stock_usage (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  stock_item_id INT NOT NULL,
  quantity_per_unit DECIMAL(12,3) NOT NULL,
  UNIQUE KEY uq_product_stock(product_id,stock_item_id),
  FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY(stock_item_id) REFERENCES stock_items(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS stock_movements (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  stock_item_id INT NOT NULL,
  change_qty DECIMAL(12,3) NOT NULL,
  reason VARCHAR(160) NOT NULL,
  order_id BIGINT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(stock_item_id) REFERENCES stock_items(id),
  FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE SET NULL
);

-- Helpful indexes for common viva queries.
CREATE INDEX idx_feedback_status ON feedback(status);
CREATE INDEX idx_stock_reorder ON stock_items(quantity, reorder_level);

-- Stored procedure example: add stock safely.
DELIMITER $$
CREATE PROCEDURE AddStock(IN p_stock_id INT, IN p_quantity DECIMAL(12,3))
BEGIN
  IF p_quantity <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Quantity must be greater than zero';
  END IF;
  UPDATE stock_items SET quantity = quantity + p_quantity WHERE id = p_stock_id;
  INSERT INTO stock_movements(stock_item_id, change_qty, reason)
  VALUES(p_stock_id, p_quantity, 'Manual stock replenishment');
END$$
DELIMITER ;

-- View for baker: stock that needs replenishment.
CREATE OR REPLACE VIEW low_stock_view AS
SELECT id, name, unit, quantity, reorder_level
FROM stock_items
WHERE quantity <= reorder_level;

-- Trigger example: prevent negative inventory.
DELIMITER $$
CREATE TRIGGER prevent_negative_stock
BEFORE UPDATE ON stock_items
FOR EACH ROW
BEGIN
  IF NEW.quantity < 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Stock cannot become negative';
  END IF;
END$$
DELIMITER ;
