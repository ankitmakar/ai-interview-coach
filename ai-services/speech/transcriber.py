"""
Speech-to-Text Transcription using OpenAI Whisper
Install: pip install openai-whisper
"""
import os
import asyncio
from typing import Optional


async def transcribe_audio_file(audio_path: str, language: str = "en") -> str:
    """
    Transcribe audio file using Whisper.
    Falls back to a simple message if Whisper is not available.
    """
    try:
        import whisper

        # Run in executor to avoid blocking async loop
        loop = asyncio.get_event_loop()
        transcript = await loop.run_in_executor(None, _transcribe_sync, audio_path, language)
        return transcript

    except ImportError:
        print("WARNING: Whisper not installed. Install with: pip install openai-whisper")
        return "[Whisper not installed - transcription unavailable. Install with: pip install openai-whisper]"
    except Exception as e:
        print(f"Transcription error: {e}")
        return f"[Transcription failed: {str(e)}]"


def _transcribe_sync(audio_path: str, language: str) -> str:
    """Synchronous Whisper transcription"""
    import whisper

    # Use 'base' model for speed; use 'small' or 'medium' for better accuracy
    model = whisper.load_model("base")
    result = model.transcribe(
        audio_path,
        language=language,
        fp16=False  # Set True if GPU available
    )
    return result.get("text", "").strip()


async def extract_audio_features(transcript: str) -> dict:
    """
    Analyze transcript for speech patterns.
    Returns filler words, sentence count, etc.
    """
    FILLER_WORDS = [
        "um", "uh", "like", "you know", "basically", "literally",
        "actually", "sort of", "kind of", "i mean", "right", "so",
        "well", "ah", "hmm", "er", "just", "okay so"
    ]

    text_lower = transcript.lower()
    words = text_lower.split()

    filler_count = {}
    for filler in FILLER_WORDS:
        count = text_lower.count(filler)
        if count > 0:
            filler_count[filler] = count

    return {
        "word_count": len(words),
        "filler_words_found": filler_count,
        "total_filler_count": sum(filler_count.values()),
        "sentences": len([s for s in transcript.split('.') if s.strip()])
    }
