from typing import Annotated, TypedDict
from langgraph.graph.message import add_messages


class AgentState(TypedDict):
    messages: Annotated[list, add_messages]
    business_type: str
    max_sites: int
    target_url: str
    pending_urls: list[str]
    scraped_content: dict
    results: list[dict]
    next_agent: str