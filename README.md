# CampusConnect

CampusConnect is a campus event discovery and registration app with a FastAPI backend and React frontend.

## Run locally

### Backend

From the project root, run:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in `backend/.env`, then start the API:

```powershell
python -m uvicorn app.main:app --reload
```

The API and interactive docs are available at `http://127.0.0.1:8000` and `http://127.0.0.1:8000/docs`.

### Frontend

In another terminal:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Vite serves the frontend and proxies `/api` requests to the backend on port `8000`.

## Project layout

- `backend/` — FastAPI routes and Supabase client
- `database/schema.sql` — database schema and sample campus data
- `frontend/` — React event discovery, details, and registrations screens
- `UIDesign/` — supplied CampusConnect design references

## Deploy to Vercel

Deploy the frontend and backend as separate Vercel projects from this repository.

### Backend

Create a Vercel project with the repository's root directory set to `backend`.
The FastAPI entrypoint is configured in `backend/pyproject.toml`. Add
`SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in the backend project's
Environment Variables settings, then deploy.

Verify the deployment by opening `/` for the health check and `/api/events` for
the events endpoint.

### Frontend

Create another Vercel project with the root directory set to `frontend`. Set
`VITE_API_URL` in the frontend project's Environment Variables to the backend
deployment's origin, including `https://` and without a trailing slash or
`/api` path. Redeploy the frontend after changing this value.
