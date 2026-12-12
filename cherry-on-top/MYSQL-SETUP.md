
# Cherry on Top – MySQL setup

## Requirements
- Node.js 18 or newer
- MySQL 8.0+
- VS Code (recommended)

## 1. Create the database
1. Start MySQL Server (for example through MySQL Workbench or XAMPP).
2. Open MySQL Workbench and run `server/schema.sql`.
3. This creates the `cherry_on_top` database and normalized tables.

## 2. Configure the connection
1. Copy `.env.example` to `.env`.
2. Set `DB_USER` and `DB_PASSWORD` to your local MySQL credentials.
3. Keep `DB_NAME=cherry_on_top` and `API_PORT=3001`.

## 3. Install and seed
In the project terminal:
```bash
npm install
npm run seed
```
The seed command adds the sample bakery products, a demo baker account and starter inventory.
Demo baker login: `admin@cherryontop.com` / `admin123`.
Change the demo password before using real customer data.

## 4. Start the project
```bash
npm run dev
```
Open `http://localhost:5173`. The React frontend runs on port 5173 and the MySQL REST API runs on port 3001.
Check the API/database connection at `http://localhost:3001/health`.

## Stock verification
Open Baker Login → Admin → Stock Verification.
1. Update the available quantity of each ingredient.
2. Add ingredients if required.
3. In Recipe Consumption Mapping, connect each bakery product to the ingredients it consumes and enter the quantity used for one product unit.
4. When an order is moved to **Completed** (delivered/picked up), the API deducts mapped ingredient quantities inside a SQL transaction. It will not deduct the same order twice.
5. If no recipe mapping exists, no ingredient is deducted. Configure recipes using your actual bakery recipe before relying on the stock balance.

## Custom cake pricing
On every cake product detail page, the customer can select multiple decoration add-ons. Each add-on has an indicative price. The “Other decoration” price is the rounded average of the listed add-on prices and its description is mandatory. The baker should confirm special-material prices before accepting the order. Reference photos and decoration choices are saved with the order.

## Gallery
On the Gallery page, use **Add images** to upload a bakery photo. Images are compressed in the browser and stored in MySQL. For production, move large images to object storage and store their URLs in MySQL.

## DBMS learning coverage
- DDL: tables, indexes, view, procedure and trigger in `server/schema.sql`.
- DML/DQL: CRUD REST endpoints and example queries in `server/DBMS-VIVA-QUERIES.sql`.
- Joins, grouping, HAVING, subqueries and UNION: example queries in `server/DBMS-VIVA-QUERIES.sql`.
- Transactions and error handling: order completion/stock deduction uses a transaction; trigger prevents negative stock.
- Stored procedure and cursor example: `AddStock` and `ListLowStockItems`.

## Important security note
This is a student project/demo. Use HTTPS, secure admin authorization on the server, environment secrets, proper image storage, backups and production-grade validation before public deployment. Do not use the demo admin password for real data.
