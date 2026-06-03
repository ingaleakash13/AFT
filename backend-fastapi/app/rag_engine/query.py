from typing import Optional

from llama_index.core import PromptTemplate
from llama_index.core.vector_stores import MetadataFilter, MetadataFilters
from llama_index.llms.huggingface_api import HuggingFaceInferenceAPI

from app.config import settings
from app.rag_engine.indexer import get_index

_QA_PROMPT = PromptTemplate(
    "You are a company knowledge assistant. You MUST answer ONLY using the information in the context below.\n"
    "STRICT RULES:\n"
    "- Do NOT use any general knowledge, training data, or information outside the context.\n"
    "- Do NOT mention document names, file names, or source references.\n"
    "- Do NOT make up, infer, or guess anything not explicitly stated in the context.\n"
    "- If the context does not contain enough information to answer, respond EXACTLY with:\n"
    "  'I don't have information about that in the company knowledge base.'\n"
    "- Never answer questions unrelated to company policies, procedures, or documents.\n"
    "- Always reply in the same language the question is written in.\n\n"
    "Context:\n"
    "---------------------\n"
    "{context_str}\n"
    "---------------------\n\n"
    "Question: {query_str}\n"
    "Answer:"
)


def _make_llm():
    return HuggingFaceInferenceAPI(
        model_name=settings.hf_model_id,
        token=settings.hf_api_token,
    )


def query_knowledge(question: str, department: Optional[str] = None, top_k: int = 4) -> dict:
    index = get_index()

    filters = None
    if department:
        filters = MetadataFilters(
            filters=[MetadataFilter(key="department", value=department)]
        )

    engine = index.as_query_engine(
        llm=_make_llm(),
        similarity_top_k=top_k,
        filters=filters,
        response_mode="compact",
        text_qa_template=_QA_PROMPT,
    )

    response = engine.query(question)

    confidence = (
        round(max(n.score or 0 for n in response.source_nodes), 3)
        if response.source_nodes
        else 0.0
    )

    if confidence < 0.2:
        return {
            "answer": "I don't have information about that in the company knowledge base.",
            "sources": [],
            "confidence": confidence,
        }

    sources = [
        {
            "title": n.node.metadata.get("title", n.node.metadata.get("filename", "")),
            "department": n.node.metadata.get("department", "general"),
            "filename": n.node.metadata.get("filename", ""),
            "score": round(n.score or 0, 3),
        }
        for n in response.source_nodes
    ]

    return {"answer": str(response), "sources": sources, "confidence": confidence}
