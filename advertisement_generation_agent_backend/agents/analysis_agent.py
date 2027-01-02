from langchain_core.messages import AIMessage
from agents.base import get_llm
from graph.state import AdState
from schemas.analysis import AdAnalysis


def analysis_node(state: AdState) -> dict:
    data = state["scraping_data"]
    source = data.get("source_website", {})
    similar = data.get("similar_websites", [])
    posts = data.get("competitor_posts", [])

    analyzer = get_llm().with_structured_output(AdAnalysis)
    result: AdAnalysis = analyzer.invoke(
        f"Analyze this business, similar businesses, and competitor social posts to extract "
        f"marketing insights for a video advertisement.\n\n"
        f"Target Business:\n{source}\n\n"
        f"Similar Businesses:\n{similar[:5]}\n\n"
        f"Collected Competitor Social Posts/Videos:\n{posts[:10]}"
    )

    return {
        "messages": [AIMessage(content="Completed advertisement analysis.", name="analysis_agent")],
        "analysis": result.model_dump(),
    }
