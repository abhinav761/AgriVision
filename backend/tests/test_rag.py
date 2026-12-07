import sys
import types
import unittest
from unittest.mock import AsyncMock, Mock, patch

from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

from backend.app.api.routes.rag import get_supabase, router
from backend.app.rag.errors import GeminiProviderError, RAGConfigurationError, RAGRetrievalError
from backend.app.rag.generator import LLMGenerator
from backend.app.rag.chunker import DocumentChunker
from backend.app.rag.loader import DocumentLoader
from backend.app.rag.retriever import DocumentRetriever
from backend.app.rag.schemas import RAGQueryRequest, RAGResponse
from backend.app.rag.service import RAGService


class FakeGeminiModels:
    def __init__(self, response=None, error=None):
        self.response = response
        self.error = error
        self.call = None

    async def generate_content(self, **kwargs):
        self.call = kwargs
        if self.error:
            raise self.error
        return self.response


class RAGTests(unittest.IsolatedAsyncioTestCase):
    async def test_gemini_receives_retrieved_context_and_returns_answer(self):
        response = types.SimpleNamespace(text="Rotate tomato crops with non-host plants.")
        models = FakeGeminiModels(response=response)
        fake_client = types.SimpleNamespace(aio=types.SimpleNamespace(models=models))
        fake_genai = types.ModuleType("google.genai")
        fake_genai.types = types.SimpleNamespace(
            GenerateContentConfig=lambda **kwargs: kwargs
        )
        generator = LLMGenerator(client_factory=lambda **_: fake_client)

        with patch.dict(sys.modules, {"google.genai": fake_genai}), patch(
            "backend.app.rag.generator.rag_config.GEMINI_API_KEY", "unit-test-key"
        ):
            answer = await generator.generate_answer(
                "How should I rotate tomatoes?",
                [{"title": "Crop rotation guide", "content": "Avoid planting tomato after tomato."}],
            )

        self.assertEqual(answer, response.text)
        self.assertIn("Crop rotation guide", models.call["contents"])
        self.assertIn("Avoid planting tomato after tomato", models.call["contents"])
        self.assertEqual(models.call["model"], generator.model_name)
        self.assertTrue(models.call["config"]["system_instruction"])

    async def test_missing_gemini_key_is_a_configuration_error(self):
        generator = LLMGenerator(client_factory=lambda **_: self.fail("client must not initialize"))
        with patch("backend.app.rag.generator.rag_config.GEMINI_API_KEY", ""):
            with self.assertRaises(RAGConfigurationError):
                await generator.generate_answer("Question", [])

    def test_retired_flash_model_migrates_to_low_latency_flash_lite(self):
        with patch(
            "backend.app.rag.generator.rag_config.GEMINI_MODEL", "gemini-1.5-flash"
        ):
            generator = LLMGenerator()
        self.assertEqual(generator.model_name, "gemini-3.5-flash-lite")

    async def test_missing_google_sdk_is_a_safe_configuration_error(self):
        generator = LLMGenerator()
        google_without_genai = types.ModuleType("google")
        with patch.dict(sys.modules, {"google": google_without_genai}), patch(
            "backend.app.rag.generator.rag_config.GEMINI_API_KEY", "unit-test-key"
        ):
            with self.assertRaisesRegex(RAGConfigurationError, "Gemini SDK is missing"):
                generator._get_client()

    async def test_quota_errors_are_mapped_without_returning_fake_answers(self):
        provider_error = RuntimeError("provider payload may contain sensitive details")
        provider_error.code = 429
        models = FakeGeminiModels(error=provider_error)
        fake_client = types.SimpleNamespace(aio=types.SimpleNamespace(models=models))
        fake_genai = types.ModuleType("google.genai")
        fake_genai.types = types.SimpleNamespace(
            GenerateContentConfig=lambda **kwargs: kwargs
        )
        generator = LLMGenerator(client_factory=lambda **_: fake_client)

        with patch.dict(sys.modules, {"google.genai": fake_genai}), patch(
            "backend.app.rag.generator.rag_config.GEMINI_API_KEY", "unit-test-key"
        ):
            with self.assertRaises(GeminiProviderError) as caught:
                await generator.generate_answer("Question", [])

        self.assertEqual(caught.exception.status_code, 429)
        self.assertNotIn("sensitive", str(caught.exception))

    def test_retriever_embeds_query_and_uses_supabase_vector_rpc(self):
        rpc_call = {}
        expected_docs = [{"title": "Leaf care", "content": "Water at soil level.", "similarity": 0.8}]

        class FakeRPC:
            def execute(self):
                return types.SimpleNamespace(data=expected_docs)

        def rpc(name, params):
            rpc_call["name"] = name
            rpc_call["params"] = params
            return FakeRPC()

        retriever = DocumentRetriever()
        client = Mock()
        client.table.return_value.select.return_value.not_.is_.return_value.limit.return_value.execute.return_value = (
            types.SimpleNamespace(data=[{"id": "document-id"}])
        )
        client.rpc.side_effect = rpc
        retriever._supabase = client
        embedder = types.SimpleNamespace(embed_text=lambda text: [0.1, 0.2, 0.3])
        with patch("backend.app.rag.retriever.get_embedder", return_value=embedder):
            docs = retriever.retrieve("How do I water leaves?")

        self.assertEqual(docs, expected_docs)
        self.assertEqual(rpc_call["name"], "match_documents")
        self.assertEqual(rpc_call["params"]["query_embedding"], [0.1, 0.2, 0.3])

    def test_retriever_failure_is_not_reported_as_empty_success(self):
        class BrokenSupabase:
            def table(self, *_args, **_kwargs):
                raise RuntimeError("database unavailable")

        retriever = DocumentRetriever()
        retriever._supabase = BrokenSupabase()
        embedder = types.SimpleNamespace(embed_text=lambda _text: [0.1])
        with patch("backend.app.rag.retriever.get_embedder", return_value=embedder):
            with self.assertRaises(RAGRetrievalError):
                retriever.retrieve("question")

    def test_retriever_skips_embedding_when_no_documents_are_indexed(self):
        retriever = DocumentRetriever()
        client = Mock()
        client.table.return_value.select.return_value.not_.is_.return_value.limit.return_value.execute.return_value = (
            types.SimpleNamespace(data=[])
        )
        retriever._supabase = client
        with patch("backend.app.rag.retriever.get_embedder") as get_embedder:
            self.assertEqual(retriever.retrieve("question"), [])
        get_embedder.assert_not_called()
        client.rpc.assert_not_called()

    def test_missing_supabase_settings_return_actionable_503(self):
        with patch("backend.app.api.routes.rag.rag_config.SUPABASE_URL", ""), patch(
            "backend.app.api.routes.rag.rag_config.SUPABASE_SERVICE_ROLE_KEY", ""
        ):
            with self.assertRaises(HTTPException) as caught:
                get_supabase()
        self.assertEqual(caught.exception.status_code, 503)
        self.assertIn("SUPABASE_URL", caught.exception.detail)

    def test_supabase_rest_endpoint_is_normalized_to_project_root(self):
        with patch(
            "backend.app.rag.config.rag_config.SUPABASE_URL",
            "https://project.supabase.co/rest/v1/",
        ):
            from backend.app.rag.config import rag_config
            self.assertEqual(rag_config.supabase_base_url, "https://project.supabase.co")

    def test_chunker_preserves_overlap_and_metadata(self):
        chunker = DocumentChunker(chunk_size=24, chunk_overlap=6)
        result = chunker.chunk_text("First paragraph has text. Second paragraph follows.", {"source": "guide"})

        self.assertGreaterEqual(len(result), 2)
        self.assertIn(result[0]["content"].split()[-1], result[1]["content"])
        self.assertEqual(result[0]["metadata"]["source"], "guide")
        self.assertEqual(result[0]["metadata"]["chunk_index"], 0)
        self.assertEqual(result[0]["metadata"]["total_chunks"], len(result))

    def test_document_ingestion_upserts_idempotently_and_removes_stale_chunks(self):
        import tempfile
        from pathlib import Path

        class FakeSupabase:
            def __init__(self):
                self.rows = []

            def table(self, _name):
                return FakeTable(self)

        class FakeTable:
            def __init__(self, supabase):
                self.supabase = supabase
                self.operation = None
                self.filters = {}
                self.rows_to_upsert = []

            def select(self, _columns):
                self.operation = "select"
                return self

            def eq(self, column, value):
                self.filters[column] = value
                return self

            def upsert(self, rows, on_conflict=None):
                self.operation = "upsert"
                self.rows_to_upsert = rows
                self.asserted_conflict = on_conflict
                return self

            def delete(self):
                self.operation = "delete"
                return self

            def execute(self):
                if self.operation == "select":
                    data = [
                        {"id": row["id"]}
                        for row in self.supabase.rows
                        if all(row.get(key) == value for key, value in self.filters.items())
                    ]
                    return types.SimpleNamespace(data=data)
                if self.operation == "upsert":
                    for row in self.rows_to_upsert:
                        self.supabase.rows = [
                            existing for existing in self.supabase.rows if existing["id"] != row["id"]
                        ]
                        self.supabase.rows.append(row)
                    return types.SimpleNamespace(data=self.rows_to_upsert)
                if self.operation == "delete":
                    self.supabase.rows = [
                        row for row in self.supabase.rows
                        if not all(row.get(key) == value for key, value in self.filters.items())
                    ]
                    return types.SimpleNamespace(data=[])
                raise AssertionError(f"Unexpected Supabase operation: {self.operation}")

        class FakeEmbedder:
            def embed_texts(self, texts):
                return [[0.0] * 384 for _ in texts]

        with tempfile.TemporaryDirectory() as temp_dir:
            corpus_dir = Path(temp_dir) / "knowledge"
            corpus_dir.mkdir()
            source_file = corpus_dir / "guide.txt"
            source_file.write_text("Agriculture guide. " * 300, encoding="utf-8")
            supabase = FakeSupabase()
            loader = DocumentLoader(
                supabase_client=supabase,
                embedding_model=FakeEmbedder(),
                document_chunker=DocumentChunker(chunk_size=180, chunk_overlap=20),
            )

            first_run = loader.ingest_directory(str(corpus_dir), batch_size=2)
            original_ids = {row["id"] for row in supabase.rows}
            second_run = loader.ingest_directory(str(corpus_dir), batch_size=2)

            self.assertEqual(first_run["chunks"], second_run["chunks"])
            self.assertEqual(len(supabase.rows), first_run["chunks"])
            self.assertEqual({row["id"] for row in supabase.rows}, original_ids)
            self.assertTrue(all(row["metadata"]["content_sha256"] for row in supabase.rows))

            source_file.write_text("Updated shorter agriculture note.", encoding="utf-8")
            updated_run = loader.ingest_directory(str(corpus_dir), batch_size=2)
            self.assertEqual(updated_run["chunks"], 1)
            self.assertEqual(len(supabase.rows), 1)

    async def test_service_injects_retrieved_context_and_preserves_sources(self):
        docs = [{"title": "Soil note", "content": "Maintain organic matter.", "similarity": 0.9}]
        generator = types.SimpleNamespace(generate_answer=AsyncMock(return_value="Use compost."))
        service = RAGService()
        service.retriever = types.SimpleNamespace(retrieve=lambda _message: docs)
        service.generator = generator

        result = await service.chat(RAGQueryRequest(message="How can I improve soil?"))

        generator.generate_answer.assert_awaited_once()
        self.assertIn("Maintain organic matter.", generator.generate_answer.await_args.kwargs["context"][0]["content"])
        self.assertEqual(result.answer, "Use compost.")
        self.assertEqual(result.sources[0].title, "Soil note")

    def test_chat_route_keeps_response_contract_and_maps_provider_failure(self):
        app = FastAPI()
        app.include_router(router, prefix="/api/v1/rag")
        app.dependency_overrides[get_supabase] = lambda: object()
        with patch("backend.app.api.routes.rag.rag_service.chat", new=AsyncMock(side_effect=GeminiProviderError("Quota reached. Retry later.", 429))):
            response = TestClient(app).post("/api/v1/rag/chat", json={"message": "Ask about crops"})

        self.assertEqual(response.status_code, 429)
        self.assertEqual(response.json()["detail"], "Quota reached. Retry later.")

        app.dependency_overrides.clear()

    def test_chat_route_success_preserves_response_schema(self):
        app = FastAPI()
        app.include_router(router, prefix="/api/v1/rag")
        app.dependency_overrides[get_supabase] = lambda: object()
        result = RAGResponse(answer="Use a soil test before adding nutrients.", sources=[], conversation_id=None)
        with patch("backend.app.api.routes.rag.rag_service.chat", new=AsyncMock(return_value=result)):
            response = TestClient(app).post("/api/v1/rag/chat", json={"message": "How do I test soil?"})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(set(response.json()), {"answer", "sources", "conversation_id"})
        self.assertEqual(response.json()["sources"], [])
        app.dependency_overrides.clear()


if __name__ == "__main__":
    unittest.main()
