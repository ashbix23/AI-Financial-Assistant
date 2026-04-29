"""Embedding generation and Pinecone upsert for RAG ingestion."""

import json
from typing import Any, Dict, List

from loguru import logger
from pinecone import Pinecone

from app.core.config import settings
from app.services.embeddings import embedding_service


class VectorService:
    """Generate embeddings and upsert chunks to Pinecone in batches of 100."""

    def __init__(self) -> None:
        """Connect to Pinecone (embeddings are handled by EmbeddingService)."""
        self.pc = Pinecone(api_key=settings.PINECONE_API_KEY)
        self.index = self.pc.Index(settings.PINECONE_INDEX_NAME)
        logger.info("Pinecone connection established.")

    @staticmethod
    def _sanitize_metadata(metadata: Dict[str, Any]) -> Dict[str, Any]:
        """Sanitize metadata to only include Pinecone-compatible types.

        Pinecone accepts: string, number, boolean, or list of strings.
        Complex objects are either JSON-serialized (whitelisted fields) or
        dropped (e.g. coordinates).
        """
        sanitized: Dict[str, Any] = {}
        exclude_fields = {"coordinates", "parent_id", "element_id", "orig_elements"}
        json_fields = {"metadata_json"}

        for key, value in metadata.items():
            if key in exclude_fields or value is None:
                continue

            if isinstance(value, (str, int, float, bool)):
                sanitized[key] = value
            elif isinstance(value, list):
                if all(isinstance(item, str) for item in value):
                    sanitized[key] = value
                elif key in json_fields:
                    sanitized[key] = json.dumps(value)
            elif isinstance(value, dict):
                if key in json_fields:
                    sanitized[key] = json.dumps(value)
            else:
                try:
                    sanitized[key] = str(value)
                except Exception:
                    logger.debug(f"Skipping metadata field '{key}' with unsupported type: {type(value)}")

        return sanitized

    async def upsert_chunks(self, chunks: List[Dict[str, Any]]) -> None:
        """Embed text chunks and upsert them to Pinecone in batches of 100."""
        if not chunks:
            logger.warning("No chunks provided for upsert.")
            return

        batch_size = 100
        total_chunks = len(chunks)
        logger.info(f"Starting upsert for {total_chunks} chunks...")

        for i in range(0, total_chunks, batch_size):
            batch = chunks[i : i + batch_size]
            texts = [c["text"] for c in batch]

            try:
                embeddings = embedding_service.embed_documents(texts)

                vectors_to_upsert = []
                for chunk, emb in zip(batch, embeddings):
                    sanitized_metadata = self._sanitize_metadata(chunk["metadata"])
                    vectors_to_upsert.append({
                        "id": chunk["id"],
                        "values": emb,
                        "metadata": sanitized_metadata,
                    })

                self.index.upsert(vectors=vectors_to_upsert)
                logger.info(f"Upserted batch {i // batch_size + 1}: {len(vectors_to_upsert)} vectors.")

            except Exception as e:
                logger.opt(exception=False).error(
                    "Failed to upsert batch starting at index {}: {}", i, str(e)
                )
                raise

        logger.info(f"Vector ingestion complete. Total chunks upserted: {total_chunks}")


vector_service = VectorService()
