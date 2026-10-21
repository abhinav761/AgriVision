class RAGConfigurationError(RuntimeError):
    """A required RAG provider or setting is missing or invalid."""


class RAGRetrievalError(RuntimeError):
    """The vector retrieval pipeline could not complete reliably."""


class GeminiProviderError(RuntimeError):
    """A safe, client-facing Gemini failure with an HTTP status."""

    def __init__(self, message: str, status_code: int):
        super().__init__(message)
        self.status_code = status_code
