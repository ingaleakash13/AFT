import os

import chromadb
from llama_index.core import Document, Settings, StorageContext, VectorStoreIndex
from llama_index.embeddings.huggingface import HuggingFaceEmbedding
from llama_index.vector_stores.chroma import ChromaVectorStore

from app.config import settings

os.makedirs(settings.chroma_persist_dir, exist_ok=True)

_index: VectorStoreIndex | None = None
_collection = None


def _get_index() -> VectorStoreIndex:
    global _index, _collection

    if _index is not None:
        return _index

    Settings.embed_model = HuggingFaceEmbedding(model_name=settings.embedding_model)

    client = chromadb.PersistentClient(path=settings.chroma_persist_dir)
    _collection = client.get_or_create_collection("company_docs")

    vector_store = ChromaVectorStore(chroma_collection=_collection)
    storage_context = StorageContext.from_defaults(vector_store=vector_store)

    _index = VectorStoreIndex.from_vector_store(vector_store, storage_context=storage_context)
    return _index


def index_document(text: str, metadata: dict):
    doc = Document(text=text, metadata=metadata)
    _get_index().insert(doc)


def delete_document(filename: str):
    global _collection
    if _collection is None:
        _get_index()
    results = _collection.get(where={"filename": filename})
    if results["ids"]:
        _collection.delete(ids=results["ids"])


def list_documents() -> list[dict]:
    global _collection
    if _collection is None:
        _get_index()
    results = _collection.get(include=["metadatas"])
    seen: dict[str, dict] = {}
    for meta in results.get("metadatas") or []:
        fname = meta.get("filename")
        if fname and fname not in seen:
            seen[fname] = {
                "filename": fname,
                "title": meta.get("title", fname),
                "department": meta.get("department", "general"),
                "version": meta.get("version", "1.0"),
                "tags": meta.get("tags", ""),
                "file_path": meta.get("file_path", ""),
                "uploaded_by": meta.get("uploaded_by", ""),
            }
    return list(seen.values())


def clear_all_documents():
    global _collection, _index
    if _collection is None:
        _get_index()
    results = _collection.get()
    if results["ids"]:
        _collection.delete(ids=results["ids"])
    _index = None


def get_index() -> VectorStoreIndex:
    return _get_index()
