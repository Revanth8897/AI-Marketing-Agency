# Web Scraping Agent Backend

A FastAPI + LangGraph multi-agent web scraping and business discovery backend. Given any website URL, it scrapes the site's details (name, location, business type, services, completed projects, reviews), discovers similar websites in parallel via DuckDuckGo, and scrapes those sites into structured JSON.

---

## Architecture & Workflow

```text
POST /scrape {"url": "https://...", "max_sites": 2}
   │
   ▼
LangGraph StateGraph (graph/builder.py)
   coordinator_agent (deterministic routing)
      ├─► scraper_agent    (scrape_full_site + gemma4:e2b → extracts seed WebsiteInfo)
      ├─► discovery_agent  (pure Python + parallel DuckDuckGo → finds similar websites)
      └─► scraper_agent    (loops over discovered URLs → extracts each WebsiteInfo)
   │
   ▼
JSON Response
   {
     "source_website": { ... },
     "business_type": "...",
     "similar_websites": [ ... ],
     "duration_seconds": 18.4
   }
```

---

## Tech Stack

- **API:** FastAPI, Uvicorn, Pydantic v2, `pydantic-settings`
- **Orchestration:** LangGraph (`StateGraph`), LangChain (`langchain-core`, `langchain-ollama`)
- **LLM:** `gemma4:e2b` via local Ollama (`http://localhost:11434`)
- **Scraping & Search:** `httpx`, `BeautifulSoup4`, `lxml`, `ddgs` (DuckDuckGo)
- **Testing:** `pytest`

---

## Project Structure

```text
web_scrapping_backend/
├── agents/
│   ├── base.py                 # Ollama LLM initialization
│   ├── coordinator_agent.py    # Deterministic workflow routing
│   ├── discovery_agent.py      # Parallel DuckDuckGo search (pure Python)
│   └── scraper_agent.py        # Multi-page scraping + structured WebsiteInfo extraction
├── config/
│   └── settings.py             # Environment settings
├── graph/
│   ├── state.py                # Shared AgentState TypedDict
│   └── builder.py              # Compiled LangGraph StateGraph
├── tools/
│   ├── scraping_tools.py       # scrape_url & scrape_full_site (homepage + 2 subpages)
│   └── search_tool.py          # DuckDuckGo search_websites & search_competitor_snippets
├── workflows/
│   └── scrape_workflow.py      # run_scrape_workflow entrypoint
├── tests/
│   └── test_scraper.py         # Unit tests with mocked httpx transport
├── main.py                     # FastAPI entrypoint (Port 8000)
├── requirements.txt
└── .env.example
```

---

## Setup & Running

### 1. Prerequisites
- Python 3.12+
- [Ollama](https://ollama.com/) running locally with `gemma4:e2b` pulled:
  ```bash
  ollama pull gemma4:e2b
  ```

### 2. Create Virtual Environment & Install
```bash
cd /Users/admin/Desktop/MANUSCRIPTS/scraping_agents/web_scrapping_backend
uv venv venv --python 3.12
source venv/bin/activate
uv pip install -r requirements.txt
```

### 3. Run the Server (Port 8000)
```bash
python -m uvicorn main:app --port 8000 --reload
```

- **Swagger UI:** http://127.0.0.1:8000/docs
- **Health Check:** http://127.0.0.1:8000/health

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Service health check |
| `POST` | `/scrape` | Scrape seed URL + discover & scrape `max_sites` similar websites |

### Example Request (`POST /scrape`)
```json
{
  "url": "https://godavariruchulu.shop/",
  "max_sites": 2
}
```

---

## Testing

```bash
python -m pytest -q
```

