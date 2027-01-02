from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_name: str = "gemma4:e2b"
    ollama_base_url: str = "http://localhost:11434"
    request_timeout: int = 15
    user_agent: str = "Mozilla/5.0"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()