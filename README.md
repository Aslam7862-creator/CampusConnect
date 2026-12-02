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
