import wave
from pathlib import Path
from uuid import uuid4

import httpx
import numpy as np

from config.settings import settings

_MOOD_PROMPTS: dict[str, str] = {
    "energetic": "energetic upbeat modern electronic hip-hop commercial music, punchy beat, instrumental, no vocals",
    "upbeat": "bright cheerful modern pop commercial background music, positive groove, instrumental, no vocals",
    "warm": "warm acoustic indie guitar and light percussion background music, friendly, instrumental, no vocals",
    "corporate": "clean modern corporate ambient background music, inspiring synth, instrumental, no vocals",
    "luxury": "warm cinematic piano and soft strings background music, premium, instrumental, no vocals",
}

# (chords_hz, bpm)
_MOOD_SYNTH: dict[str, tuple[list[tuple[float, float, float]], int]] = {
    "energetic": (
        [(293.66, 369.99, 440.00), (329.63, 415.30, 493.88), (392.00, 493.88, 587.33), (293.66, 369.99, 440.00)],
        126,
    ),
    "upbeat": (
        [(261.63, 329.63, 392.00), (392.00, 493.88, 587.33), (220.00, 261.63, 329.63), (349.23, 440.00, 523.25)],
        114,
    ),
    "warm": (
        [(220.00, 261.63, 329.63), (174.61, 220.00, 261.63), (261.63, 329.63, 392.00), (196.00, 246.94, 293.66)],
        92,
    ),
    "corporate": (
        [(220.00, 277.18, 329.63), (246.94, 311.13, 369.99), (196.00, 246.94, 293.66), (220.00, 277.18, 329.63)],
        104,
    ),
    "luxury": (
        [(174.61, 220.00, 261.63), (196.00, 246.94, 293.66), (164.81, 196.00, 246.94), (174.61, 220.00, 261.63)],
        76,
    ),
}


def _generate_hf_music(prompt: str, mood: str, out_dir: Path) -> str | None:
    if not settings.hf_api_key:
        return None

    url = f"https://router.huggingface.co/hf-inference/models/{settings.music_model}"
    try:
        with httpx.Client(timeout=60, follow_redirects=True) as client:
            resp = client.post(
                url,
                headers={"Authorization": f"Bearer {settings.hf_api_key}"},
                json={"inputs": prompt},
            )
            if resp.status_code != 200:
                print(f"[music] HF returned {resp.status_code}, using {mood} synth", flush=True)
                return None

            ctype = resp.headers.get("content-type", "")
            if not ctype.startswith("audio/") and "octet-stream" not in ctype:
                return None

            ext = ".flac" if "flac" in ctype else ".wav"
            out_path = out_dir / f"hf_music_{mood}_{uuid4().hex[:8]}{ext}"
            out_path.write_bytes(resp.content)
            print(f"[music] Generated via HF ({mood}): {out_path.name}", flush=True)
            return str(out_path)
    except Exception as exc:
        print(f"[music] HF error ({exc}), using {mood} synth", flush=True)
        return None


def get_or_generate_background_music(
    template_type: str,
    duration: float,
    music_mood: str = "upbeat",
    music_prompt: str = "",
) -> str:
    """Return a custom track from assets/music/, or HF MusicGen, or a mood-matched multi-layer synth."""
    mood = music_mood.lower().strip() if music_mood else "upbeat"
    if mood not in _MOOD_SYNTH:
        mood = "upbeat"

    music_dir = Path(__file__).resolve().parent.parent / "assets" / "music"
    if music_dir.exists():
        for target_stem in (mood, template_type):
            for candidate in sorted(music_dir.iterdir()):
                if candidate.stem == target_stem and candidate.suffix.lower() in {".mp3", ".wav", ".m4a", ".aac", ".ogg"}:
                    return str(candidate)
        tracks = sorted(
            p for p in music_dir.iterdir() if p.suffix.lower() in {".mp3", ".wav", ".m4a", ".aac", ".ogg"}
        )
        if tracks:
            return str(tracks[0])

    out_dir = Path(settings.output_dir) / "audio"
    out_dir.mkdir(parents=True, exist_ok=True)

    prompt = music_prompt.strip() or _MOOD_PROMPTS.get(mood, _MOOD_PROMPTS["upbeat"])
    hf_track = _generate_hf_music(prompt, mood, out_dir)
    if hf_track:
        return hf_track

    # Multi-layer procedural synth (warm chord pad + bassline + soft beat pulse)
    sample_rate = 44100
    total_samples = int(sample_rate * max(duration, 1.0))
    chords, bpm = _MOOD_SYNTH[mood]
    beat_sec = 60.0 / bpm
    bar_sec = beat_sec * 4

    t = np.linspace(0, duration, total_samples, endpoint=False)
    signal = np.zeros(total_samples, dtype=np.float64)

    samples_per_bar = max(1, int(sample_rate * bar_sec))
    for start in range(0, total_samples, samples_per_bar):
        end = min(total_samples, start + samples_per_bar)
        chord_idx = (start // samples_per_bar) % len(chords)
        seg_t = t[start:end]
        seg_len = end - start

        # Chord pad + octave bass
        chord = chords[chord_idx]
        pad = sum(np.sin(2 * np.pi * f * seg_t) for f in chord) / len(chord)
        bass = 0.55 * np.sin(2 * np.pi * (chord[0] / 2.0) * seg_t)
        env = np.sin(np.linspace(0, np.pi, seg_len)) ** 0.35

        # Subtle rhythmic pulse at BPM
        beat_phase = ((seg_t % beat_sec) / beat_sec)
        pulse = 0.65 + 0.35 * np.exp(-5.0 * beat_phase)
        signal[start:end] = (0.65 * pad + 0.35 * bass) * env * pulse

    fade_samples = min(int(sample_rate * 0.8), total_samples // 4)
    if fade_samples > 0:
        signal[:fade_samples] *= np.linspace(0, 1, fade_samples)
        signal[-fade_samples:] *= np.linspace(1, 0, fade_samples)

    pcm = np.clip(signal * 0.40 * 32767, -32767, 32767).astype(np.int16)
    out_path = out_dir / f"music_{mood}_{uuid4().hex[:8]}.wav"

    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(pcm.tobytes())

    return str(out_path)
