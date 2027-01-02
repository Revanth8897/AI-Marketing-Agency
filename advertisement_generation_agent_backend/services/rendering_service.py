from concurrent.futures import ThreadPoolExecutor
import textwrap
from pathlib import Path
from uuid import uuid4

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFont, ImageOps

try:
    from moviepy import AudioFileClip, CompositeAudioClip, VideoClip, concatenate_videoclips
except ImportError:  # moviepy < 2.0 fallback
    from moviepy.editor import AudioFileClip, CompositeAudioClip, VideoClip, concatenate_videoclips

from config.settings import settings
from schemas.storyboard import Scene, Storyboard
from services.image_generation_service import generate_scene_image
from services.music_service import get_or_generate_background_music
from services.voiceover_service import generate_scene_voiceover
from templates.base_template import AdTemplate
from templates.template_registry import get_template

def _load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for path in (
        "/System/Library/Fonts/Helvetica.ttc",
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ):
        if Path(path).exists():
            try:
                return ImageFont.truetype(path, size=size)
            except OSError:
                continue
    return ImageFont.load_default()


def _build_text_overlay(
    scene: Scene, brand_name: str, template: AdTemplate, width: int, height: int
) -> Image.Image:
    """Create a transparent RGBA overlay with brand header, headline, subtext, and badge."""
    overlay = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    _, accent = template.scene_palettes.get(scene.scene_type, ((24, 24, 36), (99, 102, 241)))

    draw.rectangle([0, 0, width, 14], fill=(*accent, 255))

    brand_font = _load_font(max(28, width // 22))
    headline_font = _load_font(max(44, width // 13))
    subtext_font = _load_font(max(26, width // 24))

    draw.text((60, 70), brand_name.upper(), fill=(*accent, 255), font=brand_font)

    wrapped = textwrap.fill(scene.headline, width=18)
    y_cursor = height // 3
    for line in wrapped.splitlines():
        draw.text((60, y_cursor), line, fill=(*template.text_color, 255), font=headline_font)
        y_cursor += int(headline_font.size * 1.3)

    if scene.subtext:
        sub_wrapped = textwrap.fill(scene.subtext, width=30)
        y_cursor += 30
        for line in sub_wrapped.splitlines():
            draw.text((60, y_cursor), line, fill=(*template.subtext_color, 255), font=subtext_font)
            y_cursor += int(subtext_font.size * 1.35)

    if template.show_scene_badge:
        draw.rounded_rectangle([60, height - 130, width - 60, height - 70], radius=18, fill=(*accent, 245))
        draw.text((90, height - 114), scene.scene_type.upper(), fill=(15, 23, 42, 255), font=brand_font)

    return overlay


def _make_animated_clip(
    scene: Scene,
    brand_name: str,
    template: AdTemplate,
    width: int,
    height: int,
    duration: float,
    bg_image_path: str | None = None,
) -> VideoClip:
    """Create an animated VideoClip applying zoom_in, scale_up, slide_in, or fade_in."""
    bg_color, _ = template.scene_palettes.get(scene.scene_type, ((24, 24, 36), (99, 102, 241)))

    if bg_image_path and Path(bg_image_path).exists():
        # Pre-scale slightly larger (1.2x) so zoom_in crops cleanly without pixelation
        zoom_w, zoom_h = int(width * 1.2), int(height * 1.2)
        base_hi = ImageOps.fit(Image.open(bg_image_path).convert("RGBA"), (zoom_w, zoom_h))
        dark_wash = Image.new("RGBA", (zoom_w, zoom_h), (0, 0, 0, 135))
        bg_hi = Image.alpha_composite(base_hi, dark_wash).convert("RGB")
    else:
        bg_hi = Image.new("RGB", (int(width * 1.2), int(height * 1.2)), color=bg_color)

    text_layer = _build_text_overlay(scene, brand_name, template, width, height)
    anim = (scene.animation or "fade_in").lower()

    def make_frame(t: float) -> np.ndarray:
        progress = min(1.0, max(0.0, t / max(duration, 0.1)))

        # 1. Background motion (Ken Burns zoom on zoom_in / scale_up, gentle drift otherwise)
        if anim in ("zoom_in", "scale_up"):
            scale = 1.0 + 0.16 * progress
        else:
            scale = 1.0 + 0.06 * progress

        crop_w = int((width * 1.2) / scale)
        crop_h = int((height * 1.2) / scale)
        left = (bg_hi.width - crop_w) // 2
        top = (bg_hi.height - crop_h) // 2
        bg_frame = bg_hi.crop((left, top, left + crop_w, top + crop_h)).resize(
            (width, height), Image.Resampling.BILINEAR
        )

        frame_rgba = bg_frame.convert("RGBA")

        # 2. Text overlay motion
        if anim == "slide_in":
            enter = min(1.0, t / 0.65)
            ease = 1.0 - (1.0 - enter) ** 3
            offset_x = int((1.0 - ease) * (-width * 0.45))
            frame_rgba.paste(text_layer, (offset_x, 0), text_layer)
        else:
            frame_rgba.alpha_composite(text_layer)

        rgb = frame_rgba.convert("RGB")

        # 3. Fade in over first 0.55s
        if anim == "fade_in" or t < 0.35:
            fade_dur = 0.6 if anim == "fade_in" else 0.35
            alpha = min(1.0, t / fade_dur)
            rgb = ImageEnhance.Brightness(rgb).enhance(alpha)

        return np.array(rgb)

    return VideoClip(make_frame, duration=duration)


def _attach_background_music(final_clip, storyboard: Storyboard):
    """Attach a custom track or auto-generate mood-matched background music."""
    try:
        music_path = get_or_generate_background_music(
            template_type=storyboard.template_type,
            duration=final_clip.duration,
            music_mood=storyboard.music_mood,
            music_prompt=storyboard.music_prompt,
        )
        print(f"[render] Using background music: {Path(music_path).name}", flush=True)
        bg_audio = AudioFileClip(music_path)
    except Exception as exc:
        print(f"[render] Skipping background music ({exc})", flush=True)
        return final_clip, None
    duration = final_clip.duration
    if bg_audio.duration > duration:
        bg_audio = bg_audio.subclipped(0, duration) if hasattr(bg_audio, "subclipped") else bg_audio.subclip(0, duration)

    has_voiceover = final_clip.audio is not None
    volume = 0.22 if has_voiceover else 0.65
    if hasattr(bg_audio, "with_volume_scaled"):
        bg_audio = bg_audio.with_volume_scaled(volume)
    elif hasattr(bg_audio, "volumex"):
        bg_audio = bg_audio.volumex(volume)

    if has_voiceover:
        mixed = CompositeAudioClip([final_clip.audio, bg_audio])
        clip_with_audio = (
            final_clip.with_audio(mixed) if hasattr(final_clip, "with_audio") else final_clip.set_audio(mixed)
        )
    else:
        clip_with_audio = (
            final_clip.with_audio(bg_audio) if hasattr(final_clip, "with_audio") else final_clip.set_audio(bg_audio)
        )
    return clip_with_audio, bg_audio


_DEV_RESOLUTIONS = {
    "9:16": (720, 1280),
    "16:9": (1280, 720),
    "1:1": (720, 720),
}


def render_storyboard_video(storyboard: Storyboard, brand_name: str) -> str:
    """Generate scene images + voiceovers, animate each scene, and export MP4."""
    template = get_template(storyboard.template_type)
    width, height = _DEV_RESOLUTIONS.get(storyboard.aspect_ratio, (720, 1280))

    output_dir = Path(settings.output_dir) / "videos"
    output_dir.mkdir(parents=True, exist_ok=True)
    output_path = output_dir / f"ad_{uuid4().hex[:8]}.mp4"

    def _safe_image(prompt: str) -> str | None:
        try:
            return generate_scene_image(prompt, width, height)
        except Exception as exc:
            print(f"[render] Scene image fallback ({exc})", flush=True)
            return None

    # Generate images sequentially on single Mac GPU (MPS), voiceovers in parallel
    image_paths = [_safe_image(s.visual_prompt) for s in storyboard.scenes]
    with ThreadPoolExecutor(max_workers=4) as pool:
        vo_paths = list(
            pool.map(lambda s: generate_scene_voiceover(s.voiceover or s.headline), storyboard.scenes)
        )

    clips = []
    vo_clips = []
    for scene, img_path, vo_path in zip(storyboard.scenes, image_paths, vo_paths):
        duration = float(scene.duration)
        vo_audio = None
        if vo_path and Path(vo_path).exists():
            vo_audio = AudioFileClip(vo_path)
            vo_clips.append(vo_audio)
            duration = max(duration, vo_audio.duration + 0.3)

        clip = _make_animated_clip(scene, brand_name, template, width, height, duration, img_path)
        if vo_audio is not None:
            clip = clip.with_audio(vo_audio) if hasattr(clip, "with_audio") else clip.set_audio(vo_audio)

        clips.append(clip)

    final_clip = concatenate_videoclips(clips, method="compose")
    final_clip, bg_audio = _attach_background_music(final_clip, storyboard)

    has_audio = final_clip.audio is not None
    final_clip.write_videofile(
        str(output_path),
        fps=15,
        codec="libx264",
        audio=has_audio,
        audio_codec="aac" if has_audio else None,
        logger="bar",
        preset="ultrafast",
        threads=4,
    )
    final_clip.close()
    for vo in vo_clips:
        vo.close()
    if bg_audio is not None:
        bg_audio.close()

    return str(output_path)
