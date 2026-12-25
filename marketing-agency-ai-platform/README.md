# Marketing Agency AI Platform (Foundation + Agent 01)

Clean, scalable full-stack foundation for the Marketing Agency Startup Application.
Designed for stage-by-stage development starting with **Agent 01: Web Scraper / Brand Audit Foundation**.

## Tech Stack
- **Frontend:** React.js + TypeScript + Vite + Tailwind CSS (`frontend/`)
- **Backend:** Python FastAPI + Swagger UI (`/docs`) (`backend/`)
- **Database:** PostgreSQL via SQLAlchemy (works with local PostgreSQL or Supabase; SQLite fallback supported for quick local test)

## Folder Structure
```text
marketing-agency-ai-platform/
├── frontend/                           # React + TypeScript (Vite) UI
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx              # Top navigation & Swagger link
│   │   │   ├── SearchForm.tsx          # URL / Brand input form
│   │   │   ├── ResultCard.tsx          # Displays backend API response
│   │   │   └── HistoryList.tsx         # Displays PostgreSQL saved records
│   │   ├── services/
│   │   │   └── api.ts                  # Typed REST API client (axios/fetch)
│   │   ├── types/
│   │   │   └── audit.ts                # TypeScript interfaces matching backend schemas
│   │   ├── App.tsx                     # Main dashboard layout
│   │   ├── main.tsx                    # React entry point
│   │   └── index.css                   # Tailwind CSS imports
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── .env.example
├── backend/                            # Python FastAPI REST API
│   ├── app/
│   │   ├── main.py                     # FastAPI app, CORS & Swagger entry
│   │   ├── core/
│   │   │   └── config.py               # Environment config (.env)
│   │   ├── db/
│   │   │   ├── database.py             # PostgreSQL SQLAlchemy engine & session
│   │   │   └── models.py               # Database tables (brand_audits)
│   │   ├── schemas/
│   │   │   └── audit_schema.py         # Pydantic request/response models
│   │   ├── services/
│   │   │   └── audit_service.py        # Business logic (plug in Agent 01 here later)
│   │   └── api/
│   │       └── routes.py               # REST endpoints (/api/v1/audits)
│   ├── requirements.txt
│   └── .env.example
├── .gitignore
└── README.md
```

## How to Run Locally

### 1. Backend (FastAPI + PostgreSQL)
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Mac / Linux:
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env to set your PostgreSQL / Supabase DATABASE_URL

uvicorn app.main:app --reload --port 8000
```
- API Base URL: `http://localhost:8000`
- Swagger UI Docs: `http://localhost:8000/docs`

### 2. Frontend (React + TypeScript + Vite)
Open a new terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
- Frontend URL: `http://localhost:5173`

### 3. Push to GitHub
```bash
cd marketing-agency-ai-platform
git init
git add .
git commit -m "chore: initial React+TS, FastAPI, PostgreSQL foundation"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```
