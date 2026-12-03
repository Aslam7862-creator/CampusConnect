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
```

Create `backend/.env` with `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and
`SUPABASE_SERVICE_ROLE_KEY`, then start the API:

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

Before starting Vite, create `.env.local` from `.env.example` in `frontend/`,
set `VITE_API_URL=` (empty) to use the local `/api` proxy, and add your
`VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Vite proxies `/api`
requests to the backend on port `8000`.

## Project layout

- `backend/` — FastAPI routes and Supabase client
- `database/schema.sql` — database schema and sample campus data
- `frontend/` — React event discovery, details, and registrations screens
- `UIDesign/` — supplied CampusConnect design references

## Deploy to Vercel

Deploy the frontend and backend as separate Vercel projects from this repository.

### Configure Supabase

Run `database/schema.sql` on a new database, then run `database/security.sql`
from the Supabase SQL Editor. On an existing database, run `database/security.sql`
to enable Row Level Security, link or create profiles for existing Auth users,
and install the registration function and policies.

The app uses Supabase email/password Auth. Add the deployed frontend origin and
your local development origin to Supabase Authentication's URL Configuration
and Redirect URLs. New accounts are students by default. To grant organizer
access to an existing account, first sign up, then promote that user's profile
in the Supabase SQL Editor. For example:

```sql
UPDATE public.users
SET role = 'organizer'
WHERE email = 'organizer@example.com';

UPDATE public.events
SET organizer_id = (
    SELECT id FROM public.users WHERE email = 'organizer@example.com'
)
WHERE organizer_id = '11111111-1111-1111-1111-111111111111';
```

### Backend

Create a Vercel project connected to this repository and set its Root Directory
to `backend`. The FastAPI entrypoint is configured in `backend/pyproject.toml`.
Set these Production (and Preview, if used) environment variables:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` — server only; never add this to the frontend
- `FRONTEND_ORIGINS` — comma-separated exact origins, such as
  `https://your-frontend.vercel.app,http://localhost:5173`

Deploy the backend and verify `https://<backend-domain>/` returns its health
check and `https://<backend-domain>/api/events` returns open events.

### Frontend

Create a second Vercel project connected to this repository and set its Root
Directory to `frontend`. The Vercel configuration includes an SPA fallback for
client-side routes. Set these environment variables for every environment you
deploy:

- `VITE_API_URL` — backend origin, including `https://`, without a trailing slash
  or `/api` path
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Redeploy the frontend after setting or changing these values. The publishable
key is intended for browser use; Row Level Security must remain enabled.
