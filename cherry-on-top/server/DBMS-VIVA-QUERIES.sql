
USE cherry_on_top;

-- 1. DQL + WHERE + ORDER BY
SELECT name, category FROM products WHERE category='Cakes' ORDER BY name;

-- 2. Aggregate + GROUP BY + HAVING
SELECT category, COUNT(*) AS product_count
FROM products GROUP BY category HAVING COUNT(*) >= 2;

-- 3. INNER JOIN: orders with their line items
SELECT o.id, o.customer_name, oi.product_name, oi.quantity, oi.unit_price
FROM orders o INNER JOIN order_items oi ON oi.order_id=o.id;

-- 4. LEFT JOIN: products and configured ingredient usage
SELECT p.name AS product, s.name AS ingredient, pu.quantity_per_unit
FROM products p LEFT JOIN product_stock_usage pu ON pu.product_id=p.id
LEFT JOIN stock_items s ON s.id=pu.stock_item_id;

-- 5. Nested query: products above the average base price
SELECT name FROM products
WHERE CAST(JSON_UNQUOTE(JSON_EXTRACT(sizes,'$[0].price')) AS DECIMAL(10,2)) >
 (SELECT AVG(CAST(JSON_UNQUOTE(JSON_EXTRACT(sizes,'$[0].price')) AS DECIMAL(10,2))) FROM products);

-- 6. UNION: names of low-stock and healthy-stock items
SELECT name, 'LOW' AS stock_status FROM stock_items WHERE quantity<=reorder_level
UNION
SELECT name, 'AVAILABLE' AS stock_status FROM stock_items WHERE quantity>reorder_level;

-- 7. View
SELECT * FROM low_stock_view;

-- 8. Stored procedure with parameters
CALL AddStock(1, 2.500);

-- 9. Transaction example (run as a single transaction)
START TRANSACTION;
UPDATE stock_items SET quantity=quantity-0.250 WHERE id=1 AND quantity>=0.250;
INSERT INTO stock_movements(stock_item_id,change_qty,reason) VALUES(1,-0.250,'Manual practice deduction');
COMMIT;

-- 10. Cursor + NOT FOUND handler example
DELIMITER $$
CREATE PROCEDURE ListLowStockItems()
BEGIN
  DECLARE finished INT DEFAULT 0;
  DECLARE item_name VARCHAR(120);
  DECLARE item_cursor CURSOR FOR
    SELECT name FROM stock_items WHERE quantity<=reorder_level;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET finished=1;
  OPEN item_cursor;
  read_loop: LOOP
    FETCH item_cursor INTO item_name;
    IF finished=1 THEN LEAVE read_loop; END IF;
    SELECT item_name AS low_stock_item;
  END LOOP;
  CLOSE item_cursor;
END$$
DELIMITER ;

-- 11. ACID/locking demonstration for viva:
-- The API uses START TRANSACTION, SELECT ... FOR UPDATE, COMMIT and ROLLBACK
-- when it updates an order and deducts stock. The prevent_negative_stock
-- trigger prevents an update from creating negative inventory.


-- 12. Stored function: calculate the current inventory value.
DELIMITER $$
CREATE FUNCTION TotalInventoryValue() RETURNS DECIMAL(14,2)
DETERMINISTIC
READS SQL DATA
BEGIN
  DECLARE total_value DECIMAL(14,2) DEFAULT 0;
  SELECT COALESCE(SUM(quantity * unit_price),0) INTO total_value FROM stock_items;
  RETURN total_value;
END$$
DELIMITER ;
SELECT TotalInventoryValue() AS inventory_value;

-- 13. DCL examples (run only when your MySQL account has user-management privileges):
-- CREATE USER 'bakery_viewer'@'localhost' IDENTIFIED BY 'ChangeThisPassword!';
-- GRANT SELECT ON cherry_on_top.products TO 'bakery_viewer'@'localhost';
-- REVOKE SELECT ON cherry_on_top.products FROM 'bakery_viewer'@'localhost';
