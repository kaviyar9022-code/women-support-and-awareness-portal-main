# Women Support & Awareness Portal

A MERN-stack application that shares information about women's rights, government schemes, helplines and support organizations. Visitors can browse, search and filter resources. Admins can sign in and manage resources.

## Technology
- React + Vite
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication and bcrypt password hashing
- Postman for API testing

## Project structure
- `client/` React frontend
- `server/` Express API, MongoDB models, authentication and routes

## Requirements
Install Node.js LTS and MongoDB Community Server, or create a MongoDB Atlas database.

## Run locally

### 1. Backend
```bash
cd server
npm install
```
Copy `.env.example` to `.env` and set `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. Generate a unique secret using the command in `.env.example`. `CLIENT_URLS` may contain comma-separated exact origins; the defaults support both local Vite hostnames. In development the frontend API URL follows its own hostname, so `localhost` and `127.0.0.1` both use same-host cookies. Set `VITE_API_URL` explicitly when deploying the frontend.

Start the backend:
```bash
npm run dev
```
Create the first admin in a second terminal:
```bash
npm run create-admin
```
Add the verified Tamil Nadu sample resources (this only inserts missing records):
```bash
npm run seed-resources
```

### 2. Frontend
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open the local URL printed by Vite (normally `http://localhost:5173`).

## Automated backend tests
The API tests use Node's built-in test runner and Supertest:
```bash
npm test
```
Tests connect only to `MONGO_TEST_URI`, which must use a database name ending in `_test`. If it is unset, the tests use `mongodb://127.0.0.1:27017/hersupport_test`. Tests create and remove only their own temporary admin/resource records; they do not clear a database.

## Postman API checks
Import `server/postman/Women Support Portal.postman_collection.json` into Postman. Set the collection variables `adminEmail` and `adminPassword`, then run the collection in order while the API and MongoDB are running. Postman's cookie jar keeps the HttpOnly admin cookie; the collection first obtains a CSRF token. Requests cover health, login/session, list/search/filter/details, protected create/update/delete, validation, and logout. Create/update/delete use a temporary resource and clean it up.

## API endpoints
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | API health |
| GET | `/api/auth/csrf` | Public | Issue a CSRF token |
| POST | `/api/auth/login` | Public + CSRF | Admin login; sets an HttpOnly cookie |
| GET | `/api/auth/me` | Admin | Validate the current admin session |
| POST | `/api/auth/logout` | CSRF | Clear the admin session |
| GET | `/api/resources` | Public | List resources; supports `search` and `category` query parameters |
| GET | `/api/resources/:id` | Public | Resource details |
| POST | `/api/resources` | Admin + CSRF | Add resource |
| PUT | `/api/resources/:id` | Admin + CSRF | Update resource |
| DELETE | `/api/resources/:id` | Admin + CSRF | Delete resource |

The browser sends the admin session as an HttpOnly cookie and includes an `X-CSRF-Token` header for state-changing requests. Do not store or send JWTs in localStorage or as Bearer tokens.

## Resource validation
Categories: `Rights`, `Scheme`, `Helpline`, `Organization`. Title and description are required; description must contain at least 20 characters. Contact number and website are optional. Add only accurate, verified information from official sources.

## Sample resource sources
The seed data was checked against official information pages on December 16, 2026:
- Women's rights: [Domestic Violence Act](https://www.tnsocialwelfare.tn.gov.in/en/social-legislations/protection-of-womens-from-domestic-violence-act) and [Workplace Harassment Act](https://www.tnsocialwelfare.tn.gov.in/en/social-legislations/sexual-harassments-of-women-at-work-place-act).
- Schemes: [Working Women Hostels](https://www.tnsocialwelfare.tn.gov.in/en/state-resource-centre-for-women/working-women-hostels), [Thozhi hostels](https://www.tnwwhcl.in/), and [Swadhar Home](https://www.tnsocialwelfare.tn.gov.in/en/state-resource-centre-for-women/swadhar-home).
- Helplines: [Tamil Nadu Women Helpline 181](https://www.tnsocialwelfare.tn.gov.in/en/state-resource-centre-for-women/women-helpline-scheme-181) and [Emergency Response Support System 112](https://112.gov.in/).
- Support organizations: [Tamil Nadu State Commission for Women](https://www.tnsocialwelfare.tn.gov.in/en/specilisations/tamil-nadu-state-commission-for-women) and [Sakhi One Stop Crisis Centre](https://www.tnsocialwelfare.tn.gov.in/en/state-resource-centre-for-women/one-stop-crisis-centre).

## Important
- `.env` contains secrets: never commit it to GitHub.
- Do not upload `node_modules`.
- Production deployments must configure HTTPS, a strong JWT secret, and the exact frontend origin(s); use `COOKIE_SAME_SITE=none` only when the frontend and API are on separate sites.
- The admin dashboard supports create, edit and delete operations.
- Verify every helpline number, scheme detail and website from official government or organization sources before publishing.
- Do not treat this starter as an emergency service. For immediate danger, contact local emergency services.
