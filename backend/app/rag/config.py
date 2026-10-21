from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_ENV_FILE = Path(__file__).resolve().parents[2] / ".env"

class RagConfig(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BACKEND_ENV_FILE,
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # Embedding Model
    EMBEDDING_MODEL: str = "sentence-transformers/all-MiniLM-L6-v2"
    VECTOR_DIMENSION: int = 384

    # Retrieval
    TOP_K: int = 5
    SIMILARITY_THRESHOLD: float = 0.5

    # LLM Configuration - Gemini API
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"

    # Supabase
    SUPABASE_URL: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""

    @property
    def supabase_base_url(self) -> str:
        """Return the project URL expected by supabase-py (without /rest/v1)."""
        configured_url = self.SUPABASE_URL.strip().rstrip("/")
        if configured_url.endswith("/rest/v1"):
            return configured_url[: -len("/rest/v1")]
        return configured_url

rag_config = RagConfig()
