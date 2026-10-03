from fastapi import APIRouter, Depends, HTTPException
from backend.app.rag.service import rag_service
from backend.app.rag.schemas import RAGQueryRequest, RAGResponse
from backend.app.rag.config import rag_config
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

# Supabase client helper for this router
def get_supabase():
    from supabase import create_client
    if not rag_config.SUPABASE_URL or not rag_config.SUPABASE_SERVICE_ROLE_KEY:
        raise HTTPException(status_code=503, detail="RAG persistence is not configured.")
    return create_client(rag_config.SUPABASE_URL, rag_config.SUPABASE_SERVICE_ROLE_KEY)

@router.post("/chat", response_model=RAGResponse)
async def chat(
    request: RAGQueryRequest,
    supabase: Client = Depends(get_supabase)
):
    """
    RAG Chat endpoint.
    Processes user message, retrieves agricultural context, and generates answer via Ollama.
    """
    try:
        # 1. Handle Conversation Persistence
        user_id = None # In a real app, we would get this from the Auth token/Request
        # For the purpose of this implementation, we assume authentication is handled
        # by a middleware that adds the user to the request state.

        # Note: Since the provided codebase doesn't have a global auth middleware
        # yet, I'll implement the core logic. If conversation_id is missing, create one.

        conv_id = request.conversation_id
        if not conv_id:
            # Simplified: creating a conversation without a real user_id for now
            # to avoid breaking if auth isn't fully integrated in this specific route.
            # In production, this would be:
            # res = supabase.table("conversations").insert({"user_id": user_id}).execute()
            # conv_id = res.data[0]["id"]
            pass

        # 2. Get RAG Answer
        response = await rag_service.chat(request)

        # 3. Persist Messages (Async)
        if conv_id:
            # Store User Message
            supabase.table("messages").insert({
                "conversation_id": conv_id,
                "user_id": user_id, # Placeholder
                "role": "user",
                "content": request.message
            }).execute()

            # Store Assistant Message
            supabase.table("messages").insert({
                "conversation_id": conv_id,
                "user_id": user_id, # Placeholder
                "role": "assistant",
                "content": response.answer
            }).execute()

        return response

    except Exception as e:
        logger.error(f"Error in RAG chat endpoint: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/conversations")
async def list_conversations(supabase: Client = Depends(get_supabase)):
    """Lists the user's agricultural conversations."""
    # Implementation would use auth.uid() from the Supabase token
    res = supabase.table("conversations").select("*").execute()
    return res.data

@router.get("/conversations/{conversation_id}/messages")
async def get_messages(conversation_id: str, supabase: Client = Depends(get_supabase)):
    """Retrieves messages for a specific conversation."""
    res = supabase.table("messages").select("*").eq("conversation_id", conversation_id).order("created_at").execute()
    return res.data
