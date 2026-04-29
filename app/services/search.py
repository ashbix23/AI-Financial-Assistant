"""Semantic search and reranking for RAG retrieval."""

import cohere
from loguru import logger
from pinecone import Pinecone

from app.core.config import settings
from app.services.embeddings import embedding_service


class SearchService:
    """Run embed -> Pinecone -> Cohere rerank for RAG context retrieval.

    Uses Voyage's `query` input type for query embeddings (paired with
    `document` at ingestion time). Filters Pinecone results by user_id for
    multi-tenancy.
    """

    def __init__(self) -> None:
        """Initialize Cohere client and Pinecone index."""
        self.cohere_client = cohere.Client(api_key=settings.COHERE_API_KEY)
        self.pc = Pinecone(api_key=settings.PINECONE_API_KEY)
        self.index = self.pc.Index(settings.PINECONE_INDEX_NAME)
        logger.info("Search service initialized.")

    async def get_context(self, query: str, user_id: str) -> str:
        """Embed query, search Pinecone, rerank with Cohere, return joined context."""
        try:
            logger.debug(f"Generating query embedding: {query[:50]}...")
            query_emb = embedding_service.embed_query(query)

            logger.debug(f"Querying Pinecone (user_id={user_id})")
            search_results = self.index.query(
                vector=query_emb,
                top_k=settings.RETRIEVAL_LIMIT,
                include_metadata=True,
                filter={"user_id": {"$eq": user_id}},
            )

            if not search_results.get("matches"):
                logger.info(f"No matches in Pinecone for user_id={user_id}")
                return ""

            logger.info(f"Found {len(search_results['matches'])} matches in Pinecone")

            chunks = []
            for match in search_results["matches"]:
                chunk_text = match["metadata"].get("text", "")
                if chunk_text:
                    chunks.append(chunk_text)

            if not chunks:
                logger.warning("No valid chunks extracted from Pinecone matches")
                return ""

            logger.debug(f"Reranking {len(chunks)} chunks with Cohere...")
            reranked_results = self.cohere_client.rerank(
                query=query,
                documents=chunks,
                top_n=settings.RERANK_LIMIT,
                model=settings.COHERE_RERANK_MODEL,
            )

            final_context_chunks = [chunks[r.index] for r in reranked_results.results]
            logger.info(f"Retrieved {len(chunks)} chunks, reranked to {len(final_context_chunks)}")

            return "\n\n---\n\n".join(final_context_chunks)

        except Exception as e:
            logger.error(f"Error in search/retrieval pipeline: {str(e)}", exc_info=True)
            raise


search_service = SearchService()
