import json
import logging
import re
import uuid
from pathlib import Path

import httpx
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import Response
from pydantic import BaseModel

from app.auth.router import get_current_user
from app.config import settings

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/voice", tags=["voice"])
SARVAM_BASE = "https://api.sarvam.ai"
VOICES_FILE = Path(__file__).parent.parent.parent / "voices.json"


def _load_voices() -> dict:
    return json.loads(VOICES_FILE.read_text())


def _save_voices(data: dict) -> None:
    VOICES_FILE.write_text(json.dumps(data, indent=2))


def _slug(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


class TTSRequest(BaseModel):
    text: str
    speaker: str = "meera"
    language_code: str = "en-IN"
    pace: float = 1.0
    pitch: float = 0.0


class TTSLocalRequest(BaseModel):
    text: str
    voice_id: str
    language_code: str = "en-IN"


@router.get("/voices")
async def list_voices(current_user=Depends(get_current_user)):
    return _load_voices()["voices"]


@router.post("/clone")
async def clone_voice(
    name: str = Form(...),
    audio: UploadFile = File(...),
    current_user=Depends(get_current_user),
):
    voices_dir = Path(settings.voices_dir)
    voices_dir.mkdir(parents=True, exist_ok=True)

    base = _slug(name) or str(uuid.uuid4())[:8]
    voice_id = base
    existing = {v["id"] for v in _load_voices()["voices"]}
    i = 1
    while voice_id in existing:
        voice_id = f"{base}-{i}"
        i += 1

    ref_path = voices_dir / f"{voice_id}.wav"
    ref_path.write_bytes(await audio.read())

    data = _load_voices()
    data["voices"].append({
        "id": voice_id,
        "label": name,
        "reference_audio": str(ref_path),
        "type": "cloned",
    })
    _save_voices(data)

    return {"id": voice_id, "label": name, "type": "cloned", "reference_audio": str(ref_path)}


@router.delete("/clone/{voice_id}")
async def delete_voice(voice_id: str, current_user=Depends(get_current_user)):
    data = _load_voices()
    voice = next((v for v in data["voices"] if v["id"] == voice_id), None)
    if not voice or voice.get("type") == "system":
        raise HTTPException(status_code=404, detail="Voice not found")

    if voice.get("reference_audio"):
        p = Path(voice["reference_audio"])
        if p.exists():
            p.unlink()

    data["voices"] = [v for v in data["voices"] if v["id"] != voice_id]
    _save_voices(data)
    return {"ok": True}


@router.post("/tts-local")
async def tts_local(req: TTSLocalRequest, current_user=Depends(get_current_user)):
    data = _load_voices()
    voice = next((v for v in data["voices"] if v["id"] == req.voice_id), None)
    if not voice or not voice.get("reference_audio"):
        raise HTTPException(status_code=404, detail="Cloned voice not found")

    try:
        from app.voice.xtts_engine import ChatterboxEngine
        wav_bytes = ChatterboxEngine.synthesize(
            text=req.text[:800],
            speaker_wav=voice["reference_audio"],
        )
    except Exception as e:
        logger.error("Chatterbox error: %s", e)
        raise HTTPException(status_code=500, detail=str(e))

    return Response(content=wav_bytes, media_type="audio/wav")


@router.post("/stt")
async def speech_to_text(
    file: UploadFile = File(...),
    language_code: str = Form("en-IN"),
    current_user=Depends(get_current_user),
):
    audio_bytes = await file.read()
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{SARVAM_BASE}/speech-to-text",
            headers={"api-subscription-key": settings.sarvam_api_key},
            files={"file": (file.filename, audio_bytes, file.content_type)},
            data={"model": "saarika:v2.5", "language_code": language_code},
            timeout=30.0,
        )
    if resp.status_code != 200:
        logger.error("Sarvam STT error %s: %s", resp.status_code, resp.text)
        raise HTTPException(status_code=resp.status_code, detail=resp.text)
    return resp.json()


@router.post("/tts")
async def text_to_speech(req: TTSRequest, current_user=Depends(get_current_user)):
    chunks = [req.text[i : i + 500] for i in range(0, min(len(req.text), 1500), 500)]
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{SARVAM_BASE}/text-to-speech",
            headers={
                "api-subscription-key": settings.sarvam_api_key,
                "Content-Type": "application/json",
            },
            json={
                "inputs": chunks,
                "target_language_code": req.language_code,
                "speaker": req.speaker,
                "model": "bulbul:v2",
                "pitch": req.pitch,
                "pace": req.pace,
                "loudness": 1.5,
                "speech_sample_rate": 22050,
                "enable_preprocessing": True,
            },
            timeout=30.0,
        )
    if resp.status_code != 200:
        raise HTTPException(status_code=resp.status_code, detail=resp.text)
    return resp.json()
