import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.auth import models as auth_models
from app.auth.router import router as auth_router
from app.config import settings
from app.database.db import Base, engine
from app.document_processor.router import router as doc_router
from app.rag_engine.router import router as query_router
from app.voice.router import router as voice_router

os.makedirs(settings.upload_dir, exist_ok=True)
os.makedirs(os.path.join(settings.upload_dir, "general"), exist_ok=True)
os.makedirs(os.path.join(settings.upload_dir, "hr"), exist_ok=True)
os.makedirs(settings.chroma_persist_dir, exist_ok=True)
os.makedirs(settings.voices_dir, exist_ok=True)
os.makedirs(os.path.dirname(settings.database_url.replace("sqlite:///", "")), exist_ok=True)

Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Avatar For Company API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(doc_router)
app.include_router(query_router)
app.include_router(voice_router)


@app.get("/health")
def health():
    return {"status": "ok"}
