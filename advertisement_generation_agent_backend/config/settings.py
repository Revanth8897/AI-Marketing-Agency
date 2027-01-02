from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_name: str = "gemma4:e2b"
    ollama_base_url: str = "http://localhost:11434"
    scraper_api_url: str = "http://127.0.0.1:8000"
    competitor_api_url: str = "http://127.0.0.1:8002"
    output_dir: str = "outputs"
    hf_api_key: str = ""
    image_model: str = "stabilityai/sdxl-turbo"
    music_model: str = "facebook/musicgen-small"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
