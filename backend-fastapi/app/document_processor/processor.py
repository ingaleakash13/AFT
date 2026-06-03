from pathlib import Path

import fitz  # PyMuPDF
import pandas as pd
import pdfplumber
from docx import Document

from app.config import settings


def save_upload(file_content: bytes, filename: str, department: str) -> str:
    dest = Path(settings.upload_dir) / department
    dest.mkdir(parents=True, exist_ok=True)
    file_path = dest / filename
    file_path.write_bytes(file_content)
    return str(file_path)


def extract_text(file_path: str) -> str:
    ext = Path(file_path).suffix.lower()
    extractors = {
        ".pdf": _extract_pdf,
        ".docx": _extract_docx,
        ".xlsx": _extract_excel,
        ".xls": _extract_excel,
        ".csv": _extract_csv,
        ".txt": lambda p: Path(p).read_text(encoding="utf-8", errors="ignore"),
    }
    if ext not in extractors:
        raise ValueError(f"Unsupported file type: {ext}")
    return extractors[ext](file_path)


def _extract_pdf(path: str) -> str:
    text = ""
    with fitz.open(path) as doc:
        for page in doc:
            text += page.get_text()
    return text.strip()


def _extract_docx(path: str) -> str:
    doc = Document(path)
    return "\n".join(p.text for p in doc.paragraphs if p.text.strip())


def _extract_excel(path: str) -> str:
    sheets = pd.read_excel(path, sheet_name=None)
    return "\n\n".join(
        f"Sheet: {name}\n{df.to_string(index=False)}" for name, df in sheets.items()
    )


def _extract_csv(path: str) -> str:
    return pd.read_csv(path).to_string(index=False)
