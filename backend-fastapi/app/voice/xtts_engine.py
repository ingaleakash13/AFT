import io
import logging
import wave

import numpy as np

logger = logging.getLogger(__name__)


class ChatterboxEngine:
    _model = None

    @classmethod
    def _load(cls):
        if cls._model is None:
            from chatterbox.tts import ChatterboxTTS  # noqa: PLC0415
            cls._model = ChatterboxTTS.from_pretrained(device="cpu")
            logger.info("ChatterboxTTS loaded (sr=%d)", cls._model.sr)
        return cls._model

    @classmethod
    def synthesize(cls, text: str, speaker_wav: str) -> bytes:
        model = cls._load()
        wav = model.generate(
            text,
            audio_prompt_path=speaker_wav,
            exaggeration=0.4,
            cfg_weight=0.5,
        )
        # wav is a float32 tensor (1, samples)
        arr = wav.squeeze().cpu().numpy()
        arr = np.clip(arr, -1.0, 1.0)
        pcm = (arr * 32767).astype(np.int16)
        buf = io.BytesIO()
        with wave.open(buf, "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(model.sr)
            wf.writeframes(pcm.tobytes())
        return buf.getvalue()
