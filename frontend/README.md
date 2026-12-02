# CampusConnect frontend

## Run locally

1. Start the FastAPI backend on `http://127.0.0.1:8000`.
2. In this directory, run `npm install` once and then `npm run dev`.
3. Open the local URL printed by Vite.

The Vite development server proxies `/api` requests to the backend. To use a different API origin, create a `.env` file with `VITE_API_URL=http://your-api-host`.

The app includes event discovery and search, event details and registration, and the current student's registrations.
