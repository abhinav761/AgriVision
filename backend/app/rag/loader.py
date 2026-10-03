import os
import logging
from typing import List, Dict, Any
from supabase import create_client, Client
from .config import rag_config
from .embedder import embedder
from .chunker import chunker

logger = logging.getLogger(__name__)

class DocumentLoader:
    def __init__(self):
        self.supabase: Client = create_client(rag_config.SUPABASE_URL, rag_config.SUPABASE_SERVICE_ROLE_KEY)

    def load_from_text(self, file_path: str) -> List[Dict[str, Any]]:
        """Loads text files from a given path."""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()

            # Basic metadata extraction from file path/name
            filename = os.path.basename(file_path)
            return [{
                "title": filename,
                "content": content,
                "source": "local_file",
                "category": "general",
                "metadata": {"file_path": file_path}
            }]
        except Exception as e:
            logger.error(f"Error loading text file {file_path}: {e}")
            return []

    def load_directory(self, directory_path: str) -> List[Dict[str, Any]]:
        """Loads all supported files from a directory."""
        documents = []
        for root, _, files in os.walk(directory_path):
            for file in files:
                if file.endswith(".txt"):
                    full_path = os.path.join(root, file)
                    documents.extend(self.load_from_text(full_path))
        return documents

loader = DocumentLoader()
