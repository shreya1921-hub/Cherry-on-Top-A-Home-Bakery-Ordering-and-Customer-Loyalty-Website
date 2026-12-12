# Deployment notes

The React frontend can be deployed to a static hosting provider, but the Express/MySQL API must also be deployed to a Node.js host with a reachable MySQL 8 database.

1. Provision MySQL and run `server/schema.sql`.
2. Set backend environment variables (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `API_PORT`, `CORS_ORIGIN`).
3. Deploy the Node API using `node server/index.js` and run `npm run seed` once.
4. Set frontend `VITE_API_URL` to the deployed API URL before building.
5. Deploy the Vite `dist` folder.

Do not deploy the local demo admin credentials or use the development API without adding server-side authorization and HTTPS.
