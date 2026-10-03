from .config import rag_config
import logging

logger = logging.getLogger(__name__)

class EmbeddingModel:
    def __init__(self):
        try:
            from sentence_transformers import SentenceTransformer
            self.model = SentenceTransformer(rag_config.EMBEDDING_MODEL)
            logger.info(f"Loaded embedding model: {rag_config.EMBEDDING_MODEL}")
        except Exception as e:
            logger.error(f"Failed to load embedding model: {e}")
            raise e

    def embed_text(self, text: str):
        """Generate a vector embedding for the given text."""
        return self.model.encode(text).tolist()

    def embed_texts(self, texts: list[str]):
        """Generate vector embeddings for a list of texts."""
        return self.model.encode(texts).tolist()

_embedder = None

def get_embedder():
    """Load the embedding model only when a RAG query needs it."""
    global _embedder
    if _embedder is None:
        _embedder = EmbeddingModel()
    return _embedder
