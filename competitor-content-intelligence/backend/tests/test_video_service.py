
import pytest

from app.services.media.video_service import (
    extract_video_info,
    download_video,
)


def test_extract_video_info(monkeypatch):
    """Test metadata extraction without downloading."""

    mock_info = {
        "title": "Test Marketing Video",
        "description": "A sample video",
        "thumbnail": "https://example.com/thumb.jpg",
        "duration": 120,
        "uploader": "Test Channel",
        "upload_date": "20261230",
        "webpage_url": "https://example.com/video",
        "formats": [
            {
                "format_id": "720",
                "ext": "mp4",
                "resolution": "1280x720",
                "height": 720,
                "fps": 30,
                "filesize": 5242880,
                "vcodec": "avc1",
                "acodec": "none",
            }
        ],
    }

    class MockYoutubeDL:
        def __init__(self, options):
            assert options["skip_download"] is True

        def __enter__(self):
            return self

        def __exit__(self, *args):
            pass

        def extract_info(self, url, download=False):
            assert download is False
            return mock_info

    monkeypatch.setattr(
        "app.services.media.video_service.yt_dlp.YoutubeDL",
        MockYoutubeDL,
    )

    result = extract_video_info("https://example.com/video")

    assert result["title"] == "Test Marketing Video"
    assert result["duration"] == 120
    assert len(result["formats"]) == 1
    assert result["formats"][0]["resolution"] == "1280x720"


def test_download_video(monkeypatch, tmp_path):
    """Test video download configuration and response."""

    class MockYoutubeDL:
        def __init__(self, options):
            assert options["format"] == "bestvideo+bestaudio/best"
            assert options["noplaylist"] is True

        def __enter__(self):
            return self

        def __exit__(self, *args):
            pass

        def extract_info(self, url, download=True):
            assert download is True

            return {
                "title": "Test Marketing Video",
                "duration": 120,
                "filepath": str(tmp_path / "test_video.mp4"),
            }

    monkeypatch.setattr(
        "app.services.media.video_service.yt_dlp.YoutubeDL",
        MockYoutubeDL,
    )

    result = download_video(
        "https://example.com/video",
        str(tmp_path),
    )

    assert result["success"] is True
    assert result["title"] == "Test Marketing Video"
    assert result["extension"] == ".mp4"


def test_extract_video_info_requires_url():
    with pytest.raises(ValueError):
        extract_video_info("")


def test_download_video_requires_url(tmp_path):
    with pytest.raises(ValueError):
        download_video("", str(tmp_path))
