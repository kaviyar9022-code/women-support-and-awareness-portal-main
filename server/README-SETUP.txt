1. Install Node.js and MongoDB.
2. Copy .env.example to .env. Set MONGO_URI, a unique JWT_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD.
3. Run: npm install
4. Run: npm test (uses MONGO_TEST_URI or the isolated local hersupport_test database).
5. Run: npm run create-admin
6. Run: npm run seed-resources
7. Run: npm run dev

To reset the password for the existing admin account, set a new ADMIN_PASSWORD
in server/.env and run `npm run reset-admin-password` from the server folder.
The command updates only the existing account matching ADMIN_EMAIL; it does not
create or delete accounts. Do not share the .env file or password.

The browser uses an HttpOnly admin cookie and CSRF tokens. Use the same hostname
for the frontend and API during local testing (localhost or 127.0.0.1).
