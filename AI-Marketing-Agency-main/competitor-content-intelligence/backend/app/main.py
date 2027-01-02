from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.health import router as health_router
from app.api.discovery import router as discovery_router
from app.core.config import settings


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Backend for competitor social media content collection and classification.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(discovery_router)


@app.get("/")
def root():
    return {
        "message": "Competitor Content Intelligence API",
        "version": settings.app_version,
        "docs": "/docs",
    }
