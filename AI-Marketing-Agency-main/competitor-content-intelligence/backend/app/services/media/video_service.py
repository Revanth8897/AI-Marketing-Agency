
import logging
from pathlib import Path

import yt_dlp
from yt_dlp.utils import DownloadError

logger = logging.getLogger(__name__)


def extract_video_info(url: str) -> dict:
    """
    Extract video metadata and available video formats.
    Does not download the video.
    """

    if not url:
        raise ValueError("Video URL is required")

    options = {
        "quiet": True,
        "no_warnings": True,
        "skip_download": True,
        "noplaylist": True,
    }

    try:
        with yt_dlp.YoutubeDL(options) as ydl:
            info = ydl.extract_info(url, download=False)

            if not info:
                raise ValueError("Unable to extract video information")

            available_formats = []

            for fmt in info.get("formats", []):
                if fmt.get("vcodec") == "none":
                    continue

                filesize = (
                    fmt.get("filesize")
                    or fmt.get("filesize_approx")
                )

                available_formats.append({
                    "format_id": fmt.get("format_id"),
                    "extension": fmt.get("ext"),
                    "resolution": fmt.get("resolution"),
                    "height": fmt.get("height"),
                    "fps": fmt.get("fps"),
                    "filesize_mb": (
                        round(filesize / (1024 * 1024), 2)
                        if filesize else None
                    ),
                    "has_audio": fmt.get("acodec") != "none",
                })

            return {
                "title": info.get("title"),
                "description": info.get("description"),
                "thumbnail": info.get("thumbnail"),
                "duration": info.get("duration"),
                "uploader": info.get("uploader"),
                "upload_date": info.get("upload_date"),
                "webpage_url": info.get("webpage_url"),
                "formats": available_formats,
            }

    except DownloadError as exc:
        logger.exception("Video information extraction failed")
        raise RuntimeError(str(exc)) from exc


def download_video(url: str, output_dir: str) -> dict:
    """
    Download a selected video with its audio.
    Uses best available video and audio streams.
    """

    if not url:
        raise ValueError("Video URL is required")

    if not output_dir:
        raise ValueError("Output directory is required")

    download_path = Path(output_dir)
    download_path.mkdir(parents=True, exist_ok=True)

    options = {
        "format": "bestvideo+bestaudio/best",
        "outtmpl": str(
            download_path / "%(title).150B [%(id)s].%(ext)s"
        ),
        "merge_output_format": "mp4",
        "noplaylist": True,
        "quiet": True,
        "no_warnings": True,
        "restrictfilenames": True,
    }

    try:
        with yt_dlp.YoutubeDL(options) as ydl:
            info = ydl.extract_info(url, download=True)

            if not info:
                raise RuntimeError("Video download failed")

            filepath = info.get("filepath")

            if not filepath:
                filepath = info.get("_filename")

            if not filepath:
                for item in info.get("requested_downloads", []):
                    filepath = item.get("filepath")
                    if filepath:
                        break

            if not filepath:
                raise RuntimeError(
                    "Download completed but file path was not returned"
                )

            return {
                "success": True,
                "title": info.get("title"),
                "file_path": str(Path(filepath).resolve()),
                "duration": info.get("duration"),
                "extension": Path(filepath).suffix,
            }

    except DownloadError as exc:
        logger.exception("Video download failed")
        raise RuntimeError(str(exc)) from exc
