"""Load, chunk, embed, and idempotently store local text documents in Supabase."""

import hashlib
import logging
from pathlib import Path
from typing import Any, Dict, List, Optional
from uuid import NAMESPACE_URL, uuid5

from .chunker import DocumentChunker, chunker
from .config import rag_config
from .embedder import get_embedder

logger = logging.getLogger(__name__)
PROJECT_ROOT = Path(__file__).resolve().parents[3]
DEFAULT_KNOWLEDGE_DIRECTORY = PROJECT_ROOT / "data" / "knowledge_base"


class DocumentLoader:
    def __init__(
        self,
        supabase_client: Any = None,
        embedding_model: Any = None,
        document_chunker: Optional[DocumentChunker] = None,
    ):
        self._supabase = supabase_client
        self._embedder = embedding_model
        self._chunker = document_chunker or chunker

    def _client(self) -> Any:
        if self._supabase is None:
            if not rag_config.SUPABASE_URL or not rag_config.SUPABASE_SERVICE_ROLE_KEY:
                raise RuntimeError(
                    "Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env before ingesting documents."
                )
            from supabase import create_client

            self._supabase = create_client(
                rag_config.supabase_base_url,
                rag_config.SUPABASE_SERVICE_ROLE_KEY,
            )
        return self._supabase

    def _embedding_model(self) -> Any:
        if self._embedder is None:
            self._embedder = get_embedder()
        return self._embedder

    @staticmethod
    def _source_path(path: Path, project_root: Path) -> str:
        try:
            return path.resolve().relative_to(project_root.resolve()).as_posix()
        except ValueError:
            return path.resolve().as_posix()

    def load_from_text(
        self, file_path: str, project_root: Path = PROJECT_ROOT
    ) -> Dict[str, Any]:
        path = Path(file_path)
        content = path.read_text(encoding="utf-8").strip()
        if not content:
            raise ValueError(f"Document is empty: {path}")
        return {
            "title": path.stem.replace("_", " ").strip().title(),
            "content": content,
            "source": self._source_path(path, project_root),
            "category": "general",
            "metadata": {"file_name": path.name},
        }

    def load_directory(self, directory_path: str) -> List[Dict[str, Any]]:
        directory = Path(directory_path).expanduser().resolve()
        if not directory.is_dir():
            raise FileNotFoundError(f"Knowledge directory does not exist: {directory}")
        files = sorted(
            path for path in directory.rglob("*.txt") if path.is_file() and not path.name.startswith(".")
        )
        if not files:
            raise ValueError(f"No .txt knowledge documents found in {directory}")
        return [self.load_from_text(str(path), project_root=PROJECT_ROOT) for path in files]

    def ingest_directory(
        self,
        directory_path: str = str(DEFAULT_KNOWLEDGE_DIRECTORY),
        batch_size: int = 32,
    ) -> Dict[str, int]:
        """Upsert document chunks and remove stale chunks for changed files."""
        documents = self.load_directory(directory_path)
        if batch_size < 1:
            raise ValueError("batch_size must be at least one")

        client = self._client()
        embedder = self._embedding_model()
        dimensions = rag_config.VECTOR_DIMENSION
        chunks_written = 0
        files_written = 0

        for document in documents:
            source = document["source"]
            content_hash = hashlib.sha256(document["content"].encode("utf-8")).hexdigest()
            metadata = {
                **document["metadata"],
                "content_sha256": content_hash,
            }
            chunks = self._chunker.chunk_text(document["content"], metadata)
            existing = (
                client.table("documents")
                .select("id")
                .eq("source", source)
                .execute()
                .data
                or []
            )
            keep_ids = set()

            for offset in range(0, len(chunks), batch_size):
                batch = chunks[offset : offset + batch_size]
                embeddings = embedder.embed_texts([item["content"] for item in batch])
                if len(embeddings) != len(batch):
                    raise ValueError("Embedding model returned a different number of vectors than chunks.")

                rows = []
                for item, embedding in zip(batch, embeddings):
                    chunk_index = item["metadata"]["chunk_index"]
                    if len(embedding) != dimensions:
                        raise ValueError(
                            f"Embedding dimension mismatch: expected {dimensions}, received {len(embedding)}."
                        )
                    row_id = str(uuid5(NAMESPACE_URL, f"agrivision-ai:{source}:{chunk_index}"))
                    keep_ids.add(row_id)
                    rows.append(
                        {
                            "id": row_id,
                            "title": document["title"],
                            "content": item["content"],
                            "source": source,
                            "category": document["category"],
                            "metadata": item["metadata"],
                            "embedding": embedding,
                        }
                    )

                client.table("documents").upsert(rows, on_conflict="id").execute()
                chunks_written += len(rows)

            stale_ids = [row["id"] for row in existing if row.get("id") not in keep_ids]
            for stale_id in stale_ids:
                client.table("documents").delete().eq("id", stale_id).execute()

            files_written += 1
            logger.info(
                "Ingested RAG document (source=%s, chunks=%d, removed_stale=%d)",
                source,
                len(chunks),
                len(stale_ids),
            )

        return {"files": files_written, "chunks": chunks_written}


def main() -> None:
    import argparse

    parser = argparse.ArgumentParser(description="Ingest local .txt agricultural knowledge into Supabase.")
    parser.add_argument(
        "--directory",
        default=str(DEFAULT_KNOWLEDGE_DIRECTORY),
        help="Directory containing .txt files (default: data/knowledge_base)",
    )
    args = parser.parse_args()
    result = DocumentLoader().ingest_directory(args.directory)
    print(f"Ingested {result['files']} files into {result['chunks']} searchable chunks.")


if __name__ == "__main__":
    main()
