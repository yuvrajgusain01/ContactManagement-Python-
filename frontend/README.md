# Contactly — React frontend

A responsive React + Vite frontend for the FastAPI Contact Management System.

## Features
- Register and login against `/register` and `/login`
- JWT Bearer token attached automatically to API requests
- Protected dashboard with contact listing, search, create, edit and delete
- Responsive layout and form validation

## Run locally
1. Start your FastAPI backend.
2. Make sure FastAPI CORS allows `http://localhost:5173` (and optionally `http://127.0.0.1:5173`).
3. Copy `.env` to `.env` and set `VITE_API_URL=http://127.0.0.1:8000`.
4. Install and start:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Backend contract expected
- `POST /register` JSON: `{ "username": "...", "email": "...", "password": "..." }`
- `POST /login` JSON: `{ "email": "...", "password": "..." }`, response includes `access_token`
- `GET /contacts` with `Authorization: Bearer <token>`
- `POST /contact`, `PUT /contact/{contactId}`, `DELETE /contact/{contactId}` with Bearer token

Contact JSON: `{ "contactName": "...", "email": "...", "phone": "...", "address": null }`.

## Notes
This starter stores the access token in `localStorage` for straightforward learning and integration. For production, consider an HttpOnly secure cookie design and add a deliberate refresh-token/session strategy. The UI does not send `userId`; the backend must assign ownership from the authenticated user.
