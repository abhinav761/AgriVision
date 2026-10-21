from typing import Any, Dict, List


class DocumentChunker:
    """Split documents into overlapping chunks without an extra dependency."""

    def __init__(self, chunk_size: int = 700, chunk_overlap: int = 100):
        if chunk_size <= 0:
            raise ValueError("chunk_size must be greater than zero")
        if chunk_overlap < 0 or chunk_overlap >= chunk_size:
            raise ValueError("chunk_overlap must be between zero and chunk_size")
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap

    def split_text(self, text: str) -> List[str]:
        text = text.strip()
        if not text:
            return []

        chunks: List[str] = []
        start = 0
        while start < len(text):
            end = min(start + self.chunk_size, len(text))
            if end < len(text):
                # Prefer ending at a paragraph or sentence boundary, but avoid
                # producing tiny chunks when a boundary occurs too early.
                boundary = max(
                    text.rfind("\n\n", start + self.chunk_size // 2, end),
                    text.rfind(". ", start + self.chunk_size // 2, end),
                    text.rfind(" ", start + self.chunk_size // 2, end),
                )
                if boundary >= 0:
                    end = boundary + 1

            chunk = text[start:end].strip()
            if chunk:
                chunks.append(chunk)
            if end >= len(text):
                break
            start = max(start + 1, end - self.chunk_overlap)
        return chunks

    def chunk_text(self, text: str, metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        chunks = self.split_text(text)
        return [
            {
                "content": chunk,
                "metadata": {
                    **metadata,
                    "chunk_index": index,
                    "total_chunks": len(chunks),
                },
            }
            for index, chunk in enumerate(chunks)
        ]


chunker = DocumentChunker()
