import asyncio
from pathlib import Path
from uuid import uuid4

from config.settings import settings

try:
    import edge_tts
except ImportError:
    edge_tts = None


async def _synthesize(text: str, output_path: Path, voice: str) -> None:
    communicate = edge_tts.Communicate(text, voice)
    await communicate.save(str(output_path))


def generate_scene_voiceover(text: str, voice: str = "en-IN-NeerjaNeural") -> str | None:
    """Generate an MP3 voiceover for a scene using edge-tts (returns path or None)."""
    clean_text = (text or "").strip()
    if not clean_text:
        return None

    if edge_tts is None:
        print("[voiceover] edge-tts not installed. Run: uv add edge-tts", flush=True)
        return None

    output_dir = Path(settings.output_dir) / "audio"
    output_dir.mkdir(parents=True, exist_ok=True)
    output_path = output_dir / f"vo_{uuid4().hex[:8]}.mp3"

    try:
        asyncio.run(_synthesize(clean_text, output_path, voice))
        return str(output_path)
    except Exception as exc:
        print(f"[voiceover] Failed: {exc}", flush=True)
        return None
