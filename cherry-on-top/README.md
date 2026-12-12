# Cherry on Top – Home Bakery E-commerce

React + Vite frontend with a Node.js/Express REST API and MySQL database.

## Main customer features
- Browse cakes, brownies, cupcakes, jar cakes, cookies, breads, tarts, macarons and desserts.
- Search, category filtering, eggless filter and price sorting.
- Cake customisation: multi-select decoration add-ons, transparent add-on prices, reference photo upload and mandatory description for “Other”.
- Cart, checkout, UPI advance-payment proof, customer accounts and order tracking.
- Gallery with baker image uploads.

## Baker dashboard
- Dashboard, order management, products, customers and feedback moderation.
- Stock verification with ingredient quantities, low-stock alerts and product recipe consumption mapping.
- Inventory is deducted once when an order is marked Completed, using a SQL transaction. Configure the ingredient recipe quantities before relying on automatic stock deduction.

## Technology
React 18, Vite, React Router, Zustand, Axios, Express, MySQL 8, mysql2, bcryptjs, Jest and React Testing Library.

## Run locally
1. Run `server/schema.sql` in MySQL Workbench.
2. Copy `.env.example` to `.env` and enter your MySQL password.
3. Run `npm install`.
4. Run `npm run seed`.
5. Run `npm run dev`.
6. Open `http://localhost:5173`. API health check: `http://localhost:3001/health`.

Detailed instructions: [MYSQL-SETUP.md](MYSQL-SETUP.md).
DBMS query examples: [server/DBMS-VIVA-QUERIES.sql](server/DBMS-VIVA-QUERIES.sql).

Demo baker login: `admin@cherryontop.com` / `admin123`. Change the demo password before using real data.

## Important
This is a student project. The MySQL API is intended for local evaluation. Before public deployment, implement server-side role authorization for every admin endpoint, HTTPS, secure image storage, backups, stronger validation and production secrets management.
