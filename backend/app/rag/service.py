from starlette.concurrency import run_in_threadpool
from .retriever import retriever
from .generator import generator
from .schemas import RAGQueryRequest, RAGResponse, RAGSource
from .errors import RAGRetrievalError
import logging

logger = logging.getLogger(__name__)

class RAGService:
    def __init__(self):
        self.retriever = retriever
        self.generator = generator

    async def chat(
        self,
        request: RAGQueryRequest,
        history: list[dict[str, str]] | None = None,
    ) -> RAGResponse:
        """
        Orchestrates the RAG flow: Retrieval -> Grounding -> Generation.
        """
        try:
            # 1. Semantic Retrieval
            # We retrieve knowledge relevant to the user's message
            docs = await run_in_threadpool(self.retriever.retrieve, request.message)

            # 2. Enrich Context with ML Predictions
            # If ML context is provided (e.g., a disease prediction), we add it to the generator's context
            grounding_context = []

            # Add ML Prediction results as high-priority context
            if request.context:
                import json

                if "disease_prediction" in request.context or "crop_recommendation" in request.context:
                    grounding_context.append({
                        "title": "Attached field analysis report",
                        "content": json.dumps(request.context, ensure_ascii=False, indent=2, default=str),
                    })

            # Add retrieved documents
            for doc in docs:
                grounding_context.append({
                    "title": doc.get("title", "Unknown Source"),
                    "content": doc.get("content", "")
                })

            # 3. Generation
            answer = await self.generator.generate_answer(
                prompt=request.message,
                context=grounding_context,
                history=history,
            )

            # 4. Format Sources
            sources = [
                RAGSource(
                    title=doc.get("title", "Unknown"),
                    content=doc.get("content", ""),
                    source=doc.get("source"),
                    category=doc.get("category"),
                    similarity=doc.get("similarity")
                )
                for doc in docs
            ]

            return RAGResponse(
                answer=answer,
                sources=sources,
                conversation_id=request.conversation_id
            )

        except RAGRetrievalError:
            raise
        except Exception:
            logger.exception("Unexpected RAG service failure")
            raise

rag_service = RAGService()
