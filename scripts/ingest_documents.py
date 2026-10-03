import os
import logging
from typing import List, Dict, Any
from supabase import create_client, Client
from .config import rag_config
from .loader import loader
from .chunker import chunker
from .embedder import embedder

logger = logging.getLogger(__name__)

def ingest_documents():
    """
    Main pipeline to load, chunk, embed and store agricultural documents in Supabase.
    """
    # 1. Setup Supabase Client
    try:
        supabase: Client = create_client(rag_config.SUPABASE_URL, rag_config.SUPABASE_SERVICE_ROLE_KEY)
    except Exception as e:
        logger.error(f"Failed to initialize Supabase client: {e}")
        return

    # 2. Load Documents
    knowledge_dir = "data/knowledge_base"
    if not os.path.exists(knowledge_dir):
        logger.error(f"Knowledge base directory not found: {knowledge_dir}")
        return

    logger.info(f"Loading documents from {knowledge_dir}...")
    raw_docs = loader.load_directory(knowledge_dir)
    logger.info(f"Loaded {len(raw_docs)} raw documents.")

    total_chunks_processed = 0

    for doc in raw_docs:
        logger.info(f"Processing document: {doc['title']}")

        # 3. Chunk Text
        chunks = chunker.chunk_text(doc['content'], doc['metadata'])

        # Add title, source, category to each chunk for the database
        processed_chunks = []
        for chunk in chunks:
            processed_chunks.append({
                "title": doc['title'],
                "content": chunk['content'],
                "source": doc['source'],
                "category": doc['category'],
                "metadata": chunk['metadata'],
                "embedding": embedder.embed_text(chunk['content'])
            })

        # 4. Store in Supabase
        try:
            # Using the 'documents' table created in migration
            response = supabase.table("documents").insert(processed_chunks).execute()
            total_chunks_processed += len(processed_chunks)
            logger.info(f"Successfully ingested {len(processed_chunks)} chunks from {doc['title']}.")
        except Exception as e:
            logger.error(f"Error inserting chunks from {doc['title']} into Supabase: {e}")

    logger.info(f"Ingestion complete. Total chunks processed: {total_chunks_processed}")

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    ingest_documents()
