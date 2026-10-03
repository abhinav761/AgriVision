from typing import List, Dict, Any, Optional
from .retriever import retriever
from .generator import generator
from .schemas import RAGQueryRequest, RAGResponse, RAGSource
import logging

logger = logging.getLogger(__name__)

class RAGService:
    def __init__(self):
        self.retriever = retriever
        self.generator = generator

    async def chat(self, request: RAGQueryRequest) -> RAGResponse:
        """
        Orchestrates the RAG flow: Retrieval -> Grounding -> Generation.
        """
        try:
            # 1. Semantic Retrieval
            # We retrieve knowledge relevant to the user's message
            docs = self.retriever.retrieve(request.message)

            # 2. Enrich Context with ML Predictions
            # If ML context is provided (e.g., a disease prediction), we add it to the generator's context
            grounding_context = []

            # Add ML Prediction results as high-priority context
            if request.context:
                ml_context_str = ""
                if "disease_prediction" in request.context:
                    dp = request.context["disease_prediction"]
                    ml_context_str += (
                        f"Current Disease Prediction: Plant: {dp.get('plant')}, "
                        f"Disease: {dp.get('disease')}, Confidence: {dp.get('confidence')}%\n"
                    )
                if "crop_recommendation" in request.context:
                    cr = request.context["crop_recommendation"]
                    ml_context_str += (
                        f"Current Crop Recommendation: Recommended Crop: {cr.get('crop')}, "
                        f"Confidence: {cr.get('confidence')}%\n"
                    )

                if ml_context_str:
                    grounding_context.append({
                        "title": "ML Prediction Result",
                        "content": ml_context_str
                    })

            # Add retrieved documents
            for doc in docs:
                grounding_context.append({
                    "title": doc.get("title", "Unknown Source"),
                    "content": doc.get("content", "")
                })

            # 3. Generation
            answer = self.generator.generate_answer(
                prompt=request.message,
                context=grounding_context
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

        except Exception as e:
            logger.error(f"RAG service error: {e}")
            raise e

rag_service = RAGService()
