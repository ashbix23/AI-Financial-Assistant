"""Application configuration loaded from environment variables."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Pydantic settings for API keys, model config, and RAG hyperparameters.

    All values are loaded from the .env file. Required keys must be set
    in the environment. Optional fields have defaults.
    """
    PROJECT_NAME: str = "Financial RAG System"
    API_V1_STR: str = "/api/v1"

    # API Keys
    ANTHROPIC_API_KEY: str
    COHERE_API_KEY: str
    PINECONE_API_KEY: str
    VOYAGE_API_KEY: str

    # Pinecone
    PINECONE_INDEX_NAME: str = "financial-rag-index"
    PINECONE_DIMENSION: int = 512  # voyage-3-lite default
    PINECONE_METRIC: str = "cosine"

    # Models
    LLM_MODEL: str = "claude-haiku-4-5"
    VOYAGE_EMBED_MODEL: str = "voyage-3-lite"
    COHERE_RERANK_MODEL: str = "rerank-english-v3.0"

    # RAG hyperparameters
    CHUNK_SIZE: int = 1500
    CHUNK_OVERLAP: int = 200
    RETRIEVAL_LIMIT: int = 50
    RERANK_LIMIT: int = 10

    # Ingestion
    ALLOWED_EXTENSIONS: str = ".pdf,.txt,.html"
    MAX_UPLOAD_MB: int = 50

    ENVIRONMENT: str = "production"
    LOG_LEVEL: str = "INFO"

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True, extra="ignore")


settings = Settings()
