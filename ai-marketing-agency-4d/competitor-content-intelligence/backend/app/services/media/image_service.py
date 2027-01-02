
import logging
import mimetypes
import subprocess
import urllib.request

from pathlib import Path
from urllib.parse import urlparse, unquote

logger = logging.getLogger(__name__)


def extract_image_urls(url: str) -> list[str]:
    """
    Extract accessible image URLs using gallery-dl.
    Does not download images.
    """

    if not url:
        raise ValueError("Image URL is required")

    command = [
        "gallery-dl",
        "--get-urls",
        "--no-colors",
        url,
    ]

    try:
        result = subprocess.run(
            command,
            capture_output=True,
            text=True,
            timeout=120,
            check=False,
        )

        if result.returncode != 0:
            raise RuntimeError(
                result.stderr.strip() or "gallery-dl extraction failed"
            )

        image_urls = [
            line.strip()
            for line in result.stdout.splitlines()
            if line.strip().startswith(("http://", "https://"))
        ]

        return list(dict.fromkeys(image_urls))

    except subprocess.TimeoutExpired as exc:
        raise RuntimeError("Image extraction timed out") from exc

    except FileNotFoundError as exc:
        raise RuntimeError(
            "gallery-dl is not installed or not available in PATH"
        ) from exc


def download_image(image_url: str, output_dir: str) -> dict:
    """
    Download one selected image to the local computer.
    """

    if not image_url:
        raise ValueError("Image URL is required")

    if not output_dir:
        raise ValueError("Output directory is required")

    parsed = urlparse(image_url)

    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise ValueError("Invalid image URL")

    download_path = Path(output_dir)
    download_path.mkdir(parents=True, exist_ok=True)

    filename = unquote(Path(parsed.path).name)

    if not filename:
        filename = "downloaded_image"

    filename = Path(filename).name
    filename = "".join(
        char for char in filename
        if char.isalnum() or char in ("-", "_", ".")
    )

    if not filename:
        filename = "downloaded_image"

    try:
        request = urllib.request.Request(
            image_url,
            headers={"User-Agent": "Mozilla/5.0"},
        )

        with urllib.request.urlopen(request, timeout=60) as response:

            content_type = response.headers.get_content_type()

            if not content_type.startswith("image/"):
                raise ValueError("URL did not return an image")

            extension = mimetypes.guess_extension(content_type)

            if not extension:
                extension = ".img"

            if not Path(filename).suffix:
                filename += extension

            filepath = download_path / filename

            if filepath.exists():
                filepath = download_path / (
                    f"{filepath.stem}_{len(list(download_path.iterdir()))}"
                    f"{filepath.suffix}"
                )

            with filepath.open("wb") as file:
                while True:
                    chunk = response.read(1024 * 1024)

                    if not chunk:
                        break

                    file.write(chunk)

        return {
            "success": True,
            "filename": filepath.name,
            "file_path": str(filepath.resolve()),
            "content_type": content_type,
            "size_bytes": filepath.stat().st_size,
        }

    except Exception:
        logger.exception("Image download failed")
        raise
