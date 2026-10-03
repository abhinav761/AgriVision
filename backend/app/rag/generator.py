import logging
from typing import List, Dict, Any, Optional
from .config import rag_config

logger = logging.getLogger(__name__)

class LLMGenerator:
    def __init__(self):
        self.model_name = rag_config.GEMINI_MODEL

    def generate_answer(
        self,
        prompt: str,
        context: List[Dict[str, Any]],
        system_prompt: Optional[str] = None
    ) -> str:
        """
        Generates an answer using the Google Gemini API.
        """
        if system_prompt is None:
            system_prompt = (
                "You are AgriVision AI, a professional agricultural assistant. "
                "Your goal is to provide accurate, grounded, and helpful farming advice. "
                "Use the provided context to answer the user's question. "
                "If the context does not contain the answer, state that you don't know "
                "based on the available knowledge, but you can offer general guidance. "
                "Always distinguish between retrieved facts and general reasoning. "
                "Avoid inventing agricultural facts. "
                "Do not provide medical diagnoses for humans, only agricultural diagnostics. "
                "Recommend consulting qualified agricultural professionals for critical decisions. "
                "Keep answers concise and professional."
            )

        # Construct the context block
        context_text = "\n\n".join([
            f"Source: {doc.get('title', 'Unknown')}\nContent: {doc.get('content', '')}"
            for doc in context
        ])

        # Combine everything into a single prompt for Gemini
        # Gemini handles system instructions via the model configuration,
        # but providing it explicitly in the prompt ensures consistency.
        full_prompt = (
            f"SYSTEM INSTRUCTION: {system_prompt}\n\n"
            f"RETRIEVED KNOWLEDGE:\n{context_text}\n\n"
            f"USER QUESTION: {prompt}\n\n"
            f"ASSISTANT ANSWER:"
        )

        try:
            import google.generativeai as genai
            if not rag_config.GEMINI_API_KEY:
                return "The agricultural assistant is not configured yet."
            genai.configure(api_key=rag_config.GEMINI_API_KEY)
            model = genai.GenerativeModel(
                model_name=self.model_name,
                system_instruction=system_prompt
            )

            response = model.generate_content(full_prompt)
            return response.text if response.text else "I'm sorry, I couldn't generate a response."

        except Exception as e:
            logger.error(f"Gemini API error: {e}")
            return f"Error: The AI service is currently unavailable. Please ensure the GEMINI_API_KEY is correct. Details: {str(e)}"

generator = LLMGenerator()
