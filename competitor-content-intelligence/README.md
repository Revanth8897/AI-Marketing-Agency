@'
# Competitor Content Intelligence

An AI-powered competitor research application that discovers companies' social media profiles, collects publicly available content, and presents competitor posts with engagement metrics and media previews.

## Overview

Competitor Content Intelligence helps marketing teams understand what competitors are publishing across social media platforms.

Users provide a company name and website URL. The application discovers the company's social profiles, collects available posts, ranks content using engagement metrics, and displays the results in an interactive dashboard.

## Key Features

- Company discovery using company name and website URL.
- Social media profile discovery.
- Instagram content collection.
- Support for multiple social platforms through dedicated collector modules.
- Post metadata extraction, including captions, hashtags, and publication dates.
- Engagement metrics such as views, likes, comments, shares, and reach when available.
- Content ranking based on available performance metrics.
- Media previews and manual media downloads.
- Interactive React dashboard.
- 3D globe-based extraction experience.
- FastAPI backend with API documentation.

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- Three.js
- React Three Fiber
- Motion
- Lucide React

### Backend
- Python
- FastAPI
- SQLAlchemy
- PostgreSQL
- Pydantic
- Crawl4AI
- Instaloader
- Playwright
- yt-dlp
- HTTPX

## Project Structure

```text
competitor-content-intelligence/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── services/
│   │       ├── collection/
│   │       ├── collectors/
│   │       ├── discovery/
│   │       ├── media/
│   │       └── ranking/
│   ├── tests/
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   └── services/
│   └── package.json
│
├── .gitignore
└── README.md

Prerequisites
Install the following before running the application:
- Python 3.12 or compatible version.
- Node.js and npm.
- PostgreSQL.
- Git.
Backend Setup
Open a terminal and navigate to the backend:
cd backend


Create and activate a virtual environment:
python -m venv venv
.\venv\Scripts\Activate.ps1


Install dependencies:
pip install -r requirements.txt


Environment Configuration
Create a .env file inside the backend directory.

Configure the database connection and application settings according to app/core/config.py.

Do not commit your .env file or expose database credentials.
Run the Backend
From the backend directory:
uvicorn app.main:app --loop asyncio


Backend API:
http://127.0.0.1:8000


Interactive API documentation:
http://127.0.0.1:8000/docs


Health endpoint:
http://127.0.0.1:8000/health


Frontend Setup
Open a second terminal and navigate to the frontend:
cd frontend


Install dependencies:
npm install


Start the development server:
npm run dev


Frontend:
http://localhost:5173


Running the Complete Application
1. Start PostgreSQL.
2. Configure the backend environment variables.
3. Start the FastAPI backend.
4. Start the Vite frontend in a separate terminal.
5. Open the frontend in your browser.
6. Enter a company name and website URL.
7. Start competitor discovery and review the collected content.
API Endpoints
The backend exposes API endpoints under /api/v1.
Method	Endpoint	Purpose
POST	/api/v1/competitors/	Create a competitor and initiate discovery and collection
GET	/api/v1/competitors/{id}/posts	Retrieve competitor posts and collection status
POST	/api/v1/competitors/{id}/collect	Trigger content collection
GET	/	API information
GET	/health	Health check
Media preview and download endpoints are also available through the competitor posts API.

For complete request and response details, use the FastAPI Swagger documentation at /docs.
Testing
Run backend tests from the backend directory:
pytest


Run frontend production build from the frontend directory:
npm run build


Notes
- Social media collection depends on publicly accessible content and platform restrictions.
- Some engagement metrics may be unavailable.
- Collection coverage differs by platform.
- Media previews and downloads depend on the availability and validity of source media.
- Collection data is currently maintained by the application's post store; persistence behavior may depend on the implementation.
- Never commit API credentials, database passwords, session files, or environment files.
Future Scope
- Expanded multi-platform collection.
- Marketing intent classification.
- Competitor content trend analysis.
- Campaign and content strategy insights.
- Historical competitor performance analytics.
- AI-assisted marketing recommendations.
License
This project is currently maintained as part of the AI Marketing Agency platform.
'@ | Set-Content .\competitor-content-intelligence\README.md