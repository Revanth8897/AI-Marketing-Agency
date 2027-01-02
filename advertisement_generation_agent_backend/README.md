# Advertisement Generation Agent Backend

A FastAPI + LangGraph multi-agent backend that converts scraped website and competitor data into an original **15-second MP4 video advertisement**—running locally on CPU / Apple Silicon (`mps`) without requiring a dedicated GPU server.

---

## Architecture & Workflow

```text
Input (Website URL / Scraped JSON / Business JSON)
   │
   ▼
LangGraph Intelligence (graph/builder.py)
   coordinator_agent
      ├─► analysis_agent   (gemma4:e2b → industry, audience, hooks, visual styles, CTA)
      ├─► strategy_agent   (gemma4:e2b → campaign concept, template_type, music_mood)
      └─► storyboard_agent (gemma4:e2b → 4 validated scenes: hook → reveal → benefits → cta)
   │
   ▼
Media & Rendering Pipeline (services/rendering_service.py)
   ├─ image_generation_service.py → 4 scene PNGs via local stabilityai/sdxl-turbo (MPS/CPU)
   ├─ voiceover_service.py        → 4 spoken MP3s via edge-tts (en-IN-NeerjaNeural)
   ├─ music_service.py            → custom track in assets/music/, HF MusicGen, or mood-matched synth
   └─ rendering_service.py        → Pillow + MoviePy animations (zoom_in, slide_in, fade_in, scale_up) → MP4
   │
   ▼
Outputs
   ├─ outputs/storyboards/storyboard_<id>.json
   ├─ outputs/images/scene_<id>.png
   ├─ outputs/audio/vo_<id>.mp3 & music_<mood>_<id>.wav
   └─ outputs/videos/ad_<id>.mp4  (served at /outputs/videos/ad_<id>.mp4)
```

---

## Tech Stack

- **API:** FastAPI, Uvicorn, Pydantic v2, `pydantic-settings`
- **Orchestration:** LangGraph (`StateGraph`), LangChain (`langchain-ollama`)
- **LLM:** `gemma4:e2b` via local Ollama (`http://localhost:11434`)
- **Image Generation:** `stabilityai/sdxl-turbo` via `diffusers` + `torch` (Apple Silicon `mps` / CPU)
- **Voiceover (TTS):** `edge-tts`
- **Video & Graphics:** MoviePy, Pillow, NumPy
- **Package Manager:** `uv` (Python 3.12+)

---

## Project Structure

```text
advertisement_generation_agent_backend/
├── agents/
│   ├── base.py                 # Ollama LLM initialization
│   ├── coordinator_agent.py    # Deterministic workflow routing
│   ├── analysis_agent.py       # Marketing & competitor analysis
│   ├── strategy_agent.py       # Original creative strategy & template/music selection
│   └── storyboard_agent.py     # 4-scene storyboard JSON with Pydantic validation
├── config/
│   └── settings.py             # Environment configuration
├── graph/
│   ├── state.py                # Shared AdState TypedDict
│   └── builder.py              # Compiled LangGraph StateGraph
├── schemas/
│   ├── advertisement.py        # ScrapingPayload & BusinessInputPayload
│   ├── analysis.py             # AdAnalysis schema
│   ├── strategy.py             # CreativeStrategy schema
│   ├── storyboard.py           # Scene & Storyboard schemas (duration & sequence validated)
│   └── video.py                # AdvertisementResult response schema
├── services/
│   ├── scraping_service.py     # Fetches data from :8000 (/scrape) and :8002 (/collect)
│   ├── image_generation_service.py # Local sdxl-turbo image generator
│   ├── voiceover_service.py    # edge-tts voiceover generator
│   ├── music_service.py        # Custom / HF / procedural mood-matched music
│   └── rendering_service.py    # Animated Pillow + MoviePy MP4 renderer
├── templates/
│   ├── base_template.py        # AdTemplate dataclass
│   ├── product_template.py
│   ├── service_template.py
│   ├── offer_template.py
│   ├── business_template.py
│   └── template_registry.py    # Template lookup
├── workflows/
│   └── advertisement_workflow.py
├── assets/music/               # Optional custom .mp3/.wav tracks (e.g. upbeat.mp3)
├── outputs/                    # Generated storyboards, images, audio, and MP4 videos
├── main.py                     # FastAPI entrypoint (Port 8001)
├── test_image.py               # Standalone image generation test
├── .env.example
├── Dockerfile
└── pyproject.toml
```

---

## Setup & Installation

### 1. Prerequisites
- Python 3.12+
- [`uv`](https://docs.astral.sh/uv/) installed
- [Ollama](https://ollama.com/) running locally with `gemma4:e2b` pulled:
  ```bash
  ollama pull gemma4:e2b
  ```

### 2. Install Dependencies
```bash
cd /Users/admin/Desktop/MANUSCRIPTS/scraping_agents/advertisement_generation_agent_backend
uv sync
```

### 3. Configure Environment
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Default `.env` values:
```env
MODEL_NAME=gemma4:e2b
OLLAMA_BASE_URL=http://localhost:11434
SCRAPER_API_URL=http://127.0.0.1:8000
COMPETITOR_API_URL=http://127.0.0.1:8002
OUTPUT_DIR=outputs
HF_API_KEY=
IMAGE_MODEL=stabilityai/sdxl-turbo
MUSIC_MODEL=facebook/musicgen-small
```

---

## Running the Server

```bash
uv run uvicorn main:app --port 8001 --reload
```

- **Swagger UI:** http://127.0.0.1:8001/docs
- **Health Check:** http://127.0.0.1:8001/health
- **Generated Videos:** `http://127.0.0.1:8001/outputs/videos/<filename>.mp4`

*(Note: The first image generation run downloads `stabilityai/sdxl-turbo` (~6.9 GB) once and caches it locally.)*

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Service health check |
| `POST` | `/advertisements/generate` | Full pipeline from a `website_url` (calls `:8000` and `:8002`) |
| `POST` | `/advertisements/from-scraped` | Generate ad from a `ScrapingPayload` JSON |
| `POST` | `/advertisements/from-business` | Generate ad from a `BusinessInputPayload` JSON |

### Example Request (`POST /advertisements/from-business`)
```json
{
  "business_information": {
    "business_name": "Urban Shoes",
    "website_url": "https://example.com",
    "business_type": "E-commerce",
    "industry": "Footwear",
    "description": "Online footwear store",
    "location": "Hyderabad, India",
    "tagline": "Step Into Style",
    "unique_selling_points": [
      "Lightweight footwear",
      "Affordable pricing",
      "Comfortable design"
    ]
  }
}
```

---

## Testing

### Test Single Image Generation
```bash
uv run python test_image.py
```

### Multi-Service Setup (Full Stack)
When running all 4 projects together:
1. `web_scrapping_backend` → Port `8000`
2. `competitor-content-intelligence/backend` → Port `8002`
3. `advertisement_generation_agent_backend` → Port `8001`
4. `frontend` → Port `5173`
