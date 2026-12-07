from typing import List, Dict, Any, Optional
from .config import rag_config
from .embedder import get_embedder
from .errors import RAGRetrievalError
import logging

logger = logging.getLogger(__name__)

class DocumentRetriever:
    def __init__(self):
        self._supabase = None

    def _client(self):
        if self._supabase is None:
            from supabase import create_client
            if not rag_config.SUPABASE_URL or not rag_config.SUPABASE_SERVICE_ROLE_KEY:
                raise RuntimeError("RAG Supabase credentials are not configured.")
            self._supabase = create_client(rag_config.supabase_base_url, rag_config.SUPABASE_SERVICE_ROLE_KEY)
        return self._supabase

    def retrieve(
        self,
        query: str,
        top_k: Optional[int] = None,
        category: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Performs semantic retrieval using pgvector and the match_documents RPC.
        """
        try:
            client = self._client()
            available = client.table("documents").select("id").not_.is_("embedding", "null").limit(1).execute()
            if not available.data:
                return []

            # 1. Generate embedding for the query
            query_embedding = get_embedder().embed_text(query)

            # 2. Set parameters
            k = top_k or rag_config.TOP_K
            threshold = rag_config.SIMILARITY_THRESHOLD

            # 3. Call the Supabase RPC function 'match_documents'
            # The RPC expects: query_embedding, match_threshold, match_count, filter_category
            response = client.rpc(
                "match_documents",
                {
                    "query_embedding": query_embedding,
                    "match_threshold": threshold,
                    "match_count": k,
                    "filter_category": category
                }
            ).execute()

            return response.data
        except Exception as e:
            logger.error(
                "RAG retrieval failed (error_type=%s, provider_code=%s)",
                type(e).__name__,
                getattr(e, "code", None),
            )
            raise RAGRetrievalError(
                "Agricultural document retrieval is temporarily unavailable. Please retry."
            ) from e

retriever = DocumentRetriever()
