import logging
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, Header, HTTPException, Response

from backend.app.rag.config import rag_config
from backend.app.rag.errors import (
    GeminiProviderError,
    RAGConfigurationError,
    RAGRetrievalError,
)
from backend.app.rag.schemas import RAGQueryRequest, RAGResponse
from backend.app.rag.service import rag_service

logger = logging.getLogger(__name__)
router = APIRouter()


def get_supabase():
    from supabase import create_client

    if not rag_config.SUPABASE_URL or not rag_config.SUPABASE_SERVICE_ROLE_KEY:
        raise HTTPException(
            status_code=503,
            detail="Chat history is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env.",
        )
    return create_client(rag_config.supabase_base_url, rag_config.SUPABASE_SERVICE_ROLE_KEY)


def _verified_user_id(authorization: str, supabase: Any) -> str:
    token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Sign in to use assistant chat history.")
    try:
        result = supabase.auth.get_user(token)
        user = getattr(result, "user", None)
        if user is None and isinstance(result, dict):
            user = result.get("user")
        user_id = getattr(user, "id", None) if user is not None else None
        if not user_id and isinstance(user, dict):
            user_id = user.get("id")
        if not user_id:
            raise ValueError("Supabase returned no authenticated user")
        return str(user_id)
    except Exception as exc:
        logger.info("Supabase rejected an assistant access token (error=%s)", type(exc).__name__)
        raise HTTPException(status_code=401, detail="Your session expired. Sign in again.") from exc


def get_optional_current_user_id(
    authorization: str | None = Header(default=None),
    supabase: Any = Depends(get_supabase),
) -> str | None:
    """Allow stateless anonymous questions; only authenticated chats are saved."""
    if not authorization:
        return None
    if not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Sign in to use assistant chat history.")
    return _verified_user_id(authorization, supabase)


def get_current_user_id(
    authorization: str | None = Header(default=None),
    supabase: Any = Depends(get_supabase),
) -> str:
    """Validate the caller's Supabase access token; never trust a client-supplied user id."""
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Sign in to use assistant chat history.")
    return _verified_user_id(authorization, supabase)


def _owned_conversation(supabase: Any, conversation_id: str, user_id: str) -> dict:
    result = (
        supabase.table("conversations")
        .select("id,title,created_at,updated_at")
        .eq("id", conversation_id)
        .eq("user_id", user_id)
        .limit(1)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    return result.data[0]


def _report_content(message: str, context: dict | None) -> str:
    if not context:
        return message
    import json

    report = json.dumps(context, ensure_ascii=False, indent=2, default=str)
    return f"{message}\n\nAttached field analysis report:\n{report}"


@router.post("/chat", response_model=RAGResponse)
async def chat(
    request: RAGQueryRequest,
    supabase: Any = Depends(get_supabase),
    user_id: str | None = Depends(get_optional_current_user_id),
):
    try:
        conv_id = request.conversation_id
        if conv_id and not user_id:
            raise HTTPException(status_code=401, detail="Sign in to continue a saved conversation.")
        history = []
        if conv_id and user_id:
            _owned_conversation(supabase, conv_id, user_id)
            old_messages = (
                supabase.table("messages")
                .select("role,content")
                .eq("conversation_id", conv_id)
                .eq("user_id", user_id)
                .order("created_at", desc=True)
                .limit(40)
                .execute()
            ).data or []
            # Keep recent turns within a predictable prompt size.
            history = [
                {"role": row["role"], "content": row["content"][:2000]}
                for row in reversed(old_messages)
                if row.get("role") in ("user", "assistant") and row.get("content")
            ]

        request.conversation_id = conv_id
        response = await rag_service.chat(request, history=history)

        # Keep the original stateless chat API usable without an account. The UI
        # always supplies a session, so saved histories are authenticated.
        if not user_id:
            return response

        if not conv_id:
            title = request.message.strip().replace("\n", " ")[:72] or "New conversation"
            created = supabase.table("conversations").insert({
                "user_id": user_id,
                "title": title,
            }).execute()
            if not created.data:
                raise RuntimeError("Supabase did not return the created conversation")
            conv_id = created.data[0]["id"]
            response.conversation_id = conv_id
        else:
            supabase.table("conversations").update({"updated_at": datetime.now(timezone.utc).isoformat()}).eq(
                "id", conv_id
            ).eq("user_id", user_id).execute()

        supabase.table("messages").insert([
            {
                "conversation_id": conv_id,
                "user_id": user_id,
                "role": "user",
                "content": _report_content(request.message, request.context),
            },
            {
                "conversation_id": conv_id,
                "user_id": user_id,
                "role": "assistant",
                "content": response.answer,
            },
        ]).execute()
        return response
    except HTTPException:
        raise
    except RAGConfigurationError as exc:
        logger.error("RAG configuration error: %s", type(exc).__name__)
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except RAGRetrievalError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except GeminiProviderError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Unexpected RAG chat endpoint error (type=%s)", type(exc).__name__)
        raise HTTPException(
            status_code=500,
            detail="The agricultural assistant encountered an unexpected error. Please retry.",
        ) from exc


@router.get("/conversations")
async def list_conversations(
    supabase: Any = Depends(get_supabase),
    user_id: str = Depends(get_current_user_id),
):
    result = (
        supabase.table("conversations")
        .select("id,title,created_at,updated_at")
        .eq("user_id", user_id)
        .order("updated_at", desc=True)
        .limit(100)
        .execute()
    )
    return result.data or []


@router.get("/conversations/{conversation_id}/messages")
async def get_messages(
    conversation_id: str,
    supabase: Any = Depends(get_supabase),
    user_id: str = Depends(get_current_user_id),
):
    _owned_conversation(supabase, conversation_id, user_id)
    result = (
        supabase.table("messages")
        .select("id,role,content,created_at")
        .eq("conversation_id", conversation_id)
        .eq("user_id", user_id)
        .order("created_at")
        .execute()
    )
    return result.data or []


@router.delete("/conversations/{conversation_id}", status_code=204)
async def delete_conversation(
    conversation_id: str,
    supabase: Any = Depends(get_supabase),
    user_id: str = Depends(get_current_user_id),
):
    _owned_conversation(supabase, conversation_id, user_id)
    supabase.table("conversations").delete().eq("id", conversation_id).eq(
        "user_id", user_id
    ).execute()
    return Response(status_code=204)
