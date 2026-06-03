from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.auth.router import get_current_user
from app.rag_engine import query as rag_query

router = APIRouter(prefix="/query", tags=["query"])


class QueryRequest(BaseModel):
    question: str
    department: Optional[str] = None


class QueryResponse(BaseModel):
    answer: str
    sources: list
    confidence: float


@router.post("/", response_model=QueryResponse)
def ask(request: QueryRequest, current_user=Depends(get_current_user)):
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")
    dept = request.department or current_user.department
    return rag_query.query_knowledge(request.question, department=dept)


@router.post("/general", response_model=QueryResponse)
def ask_general(request: QueryRequest, current_user=Depends(get_current_user)):
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")
    return rag_query.query_knowledge(request.question, department=None)
