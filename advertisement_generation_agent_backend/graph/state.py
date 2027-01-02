from typing import Annotated, TypedDict
from langgraph.graph.message import add_messages


class AdState(TypedDict):
    messages: Annotated[list, add_messages]
    website_url: str
    duration_seconds: int
    aspect_ratio: str
    scraping_data: dict
    analysis: dict
    strategy: dict
    storyboard: dict
    next_agent: str
