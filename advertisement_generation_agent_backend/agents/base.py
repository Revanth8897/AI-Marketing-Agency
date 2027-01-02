from langchain_ollama import ChatOllama
from config.settings import settings


def get_llm():
    return ChatOllama(
        model=settings.model_name,
        base_url=settings.ollama_base_url,
        temperature=0.3,
    )
