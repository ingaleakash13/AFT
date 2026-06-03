from pydantic_settings import BaseSettings
from pathlib import Path

BASE_DIR = Path(__file__).parent.parent


class Settings(BaseSettings):
    secret_key: str = "change-this-secret-key"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 480

    database_url: str = f"sqlite:///{BASE_DIR}/sqlite_db/app.db"
    chroma_persist_dir: str = str(BASE_DIR / "chroma_db")
    upload_dir: str = str(BASE_DIR / "uploads")

    hf_api_token: str = ""
    hf_model_id: str = "mistralai/Mistral-7B-Instruct-v0.3"
    embedding_model: str = "BAAI/bge-small-en-v1.5"

    voices_dir: str = str(BASE_DIR / "voices")
    sarvam_api_key: str = ""

    class Config:
        env_file = ".env"


settings = Settings()
