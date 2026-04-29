"""FastAPI application factory and entry point for the RAG backend service.

This service exposes the RAG API only. The user-facing UI is served by the
React frontend, and all browser traffic is routed through the Spring Boot
gateway. This module does not serve static assets.
"""

from fastapi import FastAPI
from app.api.v1 import chat, ingest
from app.core.config import settings
from pinecone import Pinecone
from loguru import logger


def create_app() -> FastAPI:
    """Create and configure the FastAPI application.

    Registers Chat and Ingestion routers, initializes Pinecone on startup,
    and exposes a health check endpoint.

    Returns:
        FastAPI: The configured application instance.
    """
    app = FastAPI(
        title=settings.PROJECT_NAME,
        version="1.0.0",
        docs_url="/docs"
    )

    @app.on_event("startup")
    async def startup_event():
        """Initialize Pinecone connection and verify index exists on startup."""
        logger.info("Initializing Pinecone connection...")
        pc = Pinecone(api_key=settings.PINECONE_API_KEY)

        if settings.PINECONE_INDEX_NAME not in pc.list_indexes().names():
            logger.warning(f"Index {settings.PINECONE_INDEX_NAME} not found. Please create it in the console.")

        app.state.pinecone = pc
        logger.info("Application startup complete.")

    app.include_router(chat.router, prefix=settings.API_V1_STR, tags=["Chat"])
    app.include_router(ingest.router, prefix=settings.API_V1_STR, tags=["Ingestion"])

    @app.get("/health")
    async def health_check():
        """Return service health status and version."""
        return {"status": "healthy", "version": "1.0.0"}

    return app


app = create_app()
