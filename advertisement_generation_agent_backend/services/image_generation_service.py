from pathlib import Path
from uuid import uuid4

import torch
from diffusers import AutoPipelineForText2Image

from config.settings import settings

_PIPE = None


def _get_pipeline():
    global _PIPE
    if _PIPE is not None:
        return _PIPE

    if torch.backends.mps.is_available():
        device = "mps"
        dtype = torch.float16
    elif torch.cuda.is_available():
        device = "cuda"
        dtype = torch.float16
    else:
        device = "cpu"
        dtype = torch.float32

    print(f"[IMAGE] Loading {settings.image_model} on {device} ({dtype})...", flush=True)
    pipe = AutoPipelineForText2Image.from_pretrained(
        settings.image_model,
        torch_dtype=dtype,
        variant="fp16" if dtype == torch.float16 else None,
    )
    pipe = pipe.to(device)
    pipe.enable_attention_slicing()
    _PIPE = pipe
    return _PIPE


def _snap_to_64(value: int) -> int:
    return max(256, (value // 64) * 64)


def generate_scene_image(
    prompt: str,
    width: int = 512,
    height: int = 896,
) -> str:
    """Generate a scene image locally on Apple Silicon (MPS) / CPU using sdxl-turbo."""
    if not prompt:
        raise ValueError("Image prompt is empty")

    output_dir = Path(settings.output_dir) / "images"
    output_dir.mkdir(parents=True, exist_ok=True)
    output_path = output_dir / f"scene_{uuid4().hex[:8]}.png"

    clean_prompt = (
        f"{prompt}, professional commercial photography, "
        "high quality, cinematic lighting, no text, no watermark"
    )

    # sdxl-turbo works best around ~512-896px and dimensions divisible by 64
    gen_w = _snap_to_64(min(width, 768))
    gen_h = _snap_to_64(min(height, 896))

    pipe = _get_pipeline()
    print(f"[IMAGE] Generating {gen_w}x{gen_h}: {clean_prompt}", flush=True)
    image = pipe(
        prompt=clean_prompt,
        num_inference_steps=4,
        guidance_scale=0.0,
        width=gen_w,
        height=gen_h,
    ).images[0]

    image.save(output_path)
    print(f"[IMAGE] Saved: {output_path}", flush=True)
    return str(output_path)
