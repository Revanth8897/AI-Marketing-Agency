from langchain_core.messages import AIMessage
from pydantic import BaseModel, Field

from agents.base import get_llm
from graph.state import AgentState


class CompetitorScore(BaseModel):
    website_url: str = Field(description="Exact website_url of the candidate")
    is_direct_competitor: bool = Field(description="True only if it is a real direct competitor, False for blogs/news/directories/unrelated sites")
    score: int = Field(description="Relevance score from 1 to 10 based on services, projects, reviews, and location match")
    match_reason: str = Field(description="1-sentence explanation comparing services, projects, reviews, and location")


class RankedCompetitors(BaseModel):
    competitors: list[CompetitorScore]


def filter_node(state: AgentState) -> dict:
    results = list(state.get("results") or [])
    if len(results) <= 1:
        return {"messages": [AIMessage(content="No candidates to filter.", name="filter_agent")]}

    source = results[0]
    candidates = [c for c in results[1:] if "error" not in c]
    if not candidates:
        return {
            "messages": [AIMessage(content="No valid scraped candidates.", name="filter_agent")],
            "results": [source],
        }

    max_sites = state.get("max_sites") or 10
    ranker = get_llm().with_structured_output(RankedCompetitors)
    ranked: RankedCompetitors = ranker.invoke(
        f"Source website:\n{source}\n\n"
        f"Evaluate each candidate below against the source website based on:\n"
        f"1. Overlapping services / products\n"
        f"2. Completed projects / portfolio\n"
        f"3. Reviews / reputation\n"
        f"4. Same business_type and location\n\n"
        f"Set is_direct_competitor=False for blogs, directories, news, or unrelated sites.\n\n"
        f"Candidates:\n{candidates}"
    )

    by_url = {c.get("website_url", "").rstrip("/"): c for c in candidates}
    top = []
    for item in sorted(ranked.competitors, key=lambda x: x.score, reverse=True):
        if not item.is_direct_competitor:
            continue
        match = by_url.get(item.website_url.rstrip("/"))
        if match:
            top.append({**match, "score": item.score, "match_reason": item.match_reason})
        if len(top) >= max_sites:
            break

    return {
        "messages": [AIMessage(content=f"Filtered down to {len(top)} top competitors.", name="filter_agent")],
        "results": [source] + top,
    }