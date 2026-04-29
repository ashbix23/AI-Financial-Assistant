"""Voyage AI embedding client.

Voyage distinguishes between document embeddings (used at ingestion time)
and query embeddings (used at search time) for retrieval quality. Both use
the same model but a different `input_type`. Calls are batched to respect
Voyage's per-request limits.
"""

from typing import List

import voyageai
from loguru import logger

from app.core.config import settings


_VOYAGE_MAX_BATCH = 128


class EmbeddingService:
    """Lazy singleton wrapper around the Voyage embeddings client."""

    def __init__(self) -> None:
        self._client: voyageai.Client | None = None

    def _get(self) -> voyageai.Client:
        if self._client is None:
            logger.info(f"Initializing Voyage client (model={settings.VOYAGE_EMBED_MODEL})")
            self._client = voyageai.Client(api_key=settings.VOYAGE_API_KEY)
        return self._client

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        """Embed document chunks for indexing. Batches to respect API limits."""
        if not texts:
            return []

        client = self._get()
        all_embeddings: List[List[float]] = []
        for i in range(0, len(texts), _VOYAGE_MAX_BATCH):
            batch = texts[i : i + _VOYAGE_MAX_BATCH]
            result = client.embed(
                texts=batch,
                model=settings.VOYAGE_EMBED_MODEL,
                input_type="document",
            )
            all_embeddings.extend(result.embeddings)
        return all_embeddings

    def embed_query(self, text: str) -> List[float]:
        """Embed a single query string for retrieval."""
        client = self._get()
        result = client.embed(
            texts=[text],
            model=settings.VOYAGE_EMBED_MODEL,
            input_type="query",
        )
        return result.embeddings[0]


embedding_service = EmbeddingService()
