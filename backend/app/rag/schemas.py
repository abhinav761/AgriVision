from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class RAGQueryRequest(BaseModel):
    message: str = Field(..., example="How do I treat tomato early blight?")
    conversation_id: Optional[str] = None
    context: Optional[Dict[str, Any]] = Field(
        default=None,
        description="ML results for disease prediction or crop recommendation"
    )

class RAGSource(BaseModel):
    title: str
    content: str
    source: Optional[str] = None
    category: Optional[str] = None
    similarity: Optional[float] = None

class RAGResponse(BaseModel):
    answer: str
    sources: List[RAGSource]
    conversation_id: Optional[str] = None
