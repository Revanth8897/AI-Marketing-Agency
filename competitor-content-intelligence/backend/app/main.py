
from fastapi import FastAPI

from app.api.health import router as health_router
from app.api.competitors import router as competitor_router
from app.api.discovery import router as discovery_router

from app.core.config import settings
from app.db.session import create_tables


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Backend for competitor social media content collection and classification.",
)

app.include_router(health_router)
app.include_router(competitor_router)
app.include_router(discovery_router)


@app.get("/")
def root():
    return {
        "message": "Competitor Content Intelligence API",
        "version": settings.app_version,
        "docs": "/docs",
    }


@app.on_event("startup")
def startup():
    create_tables()
