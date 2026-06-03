import os

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse

from app.auth.router import get_current_user, require_admin
from app.config import settings
from app.document_processor import processor
from app.rag_engine import indexer

router = APIRouter(prefix="/documents", tags=["documents"])

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".xlsx", ".xls", ".csv", ".txt"}


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    title: str = Form(...),
    department: str = Form(...),
    version: str = Form("1.0"),
    tags: str = Form(""),
    current_user=Depends(require_admin),
):
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"File type '{ext}' not supported")

    content = await file.read()
    file_path = processor.save_upload(content, file.filename, department)

    try:
        text = processor.extract_text(file_path)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Text extraction failed: {e}")

    metadata = {
        "title": title,
        "department": department,
        "version": version,
        "tags": tags,
        "filename": file.filename,
        "file_path": file_path,
        "uploaded_by": current_user.email,
    }
    indexer.index_document(text, metadata)

    return {"message": "Document uploaded and indexed", "filename": file.filename}


@router.get("/")
def list_documents(current_user=Depends(require_admin)):
    return indexer.list_documents()


@router.get("/file/{department}/{filename}")
def serve_file(department: str, filename: str, current_user=Depends(get_current_user)):
    file_path = os.path.join(settings.upload_dir, department, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(file_path, filename=filename)


@router.delete("/all")
def delete_all_documents(current_user=Depends(require_admin)):
    import shutil
    indexer.clear_all_documents()
    if os.path.exists(settings.upload_dir):
        shutil.rmtree(settings.upload_dir)
        os.makedirs(settings.upload_dir, exist_ok=True)
    return {"message": "All documents removed"}


@router.delete("/{filename}")
def delete_document(
    filename: str,
    department: str,
    current_user=Depends(require_admin),
):
    indexer.delete_document(filename)
    file_path = os.path.join(settings.upload_dir, department, filename)
    if os.path.exists(file_path):
        os.remove(file_path)
    return {"message": f"Document '{filename}' removed"}
