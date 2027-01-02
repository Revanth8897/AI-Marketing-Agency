from langchain_core.messages import AIMessage
from agents.base import get_llm
from graph.state import AdState
from schemas.storyboard import Storyboard


def storyboard_node(state: AdState) -> dict:
    source = state["scraping_data"].get("source_website", {})
    strategy = state["strategy"]
    duration = state.get("duration_seconds", 15)
    aspect_ratio = state.get("aspect_ratio", "9:16")

    planner = get_llm().with_structured_output(Storyboard)
    base_prompt = (
        f"Generate a {duration}-second ({aspect_ratio}) video advertisement storyboard "
        f"with EXACTLY 4 scenes in this exact order: 1) hook, 2) reveal, 3) benefits, 4) cta.\n\n"
        f"Rules:\n"
        f"- The sum of all 4 scene durations MUST equal {duration} seconds (e.g. 3, 4, 5, 3).\n"
        f"- Headlines must be 3-7 words, tailored specifically to this business and its location.\n"
        f"- Voiceover must be short (max 2 words per second of that scene's duration) and sound natural.\n"
        f"- Each visual_prompt MUST describe a concrete, real-world photograph for an AI image generator "
        f"(include subject + setting + lighting + location vibe, e.g. 'modern Dubai glass office, "
        f"financial advisor reviewing tablet with client, warm golden sunlight'). "
        f"NEVER use vague abstract words like 'growth', 'services', or 'benefits' alone.\n\n"
        f"Customer Details:\n"
        f"- Name: {source.get('website_name', '')} ({source.get('website_url', '')})\n"
        f"- Business Type: {source.get('business_type', '')}\n"
        f"- Location: {source.get('location', '')}\n"
        f"- Services / Products: {source.get('services', [])}\n"
        f"- Completed Projects: {source.get('completed_projects', [])}\n"
        f"- Reviews / Tagline: {source.get('reviews_summary', '')}\n\n"
        f"Strategy:\n{strategy}"
    )

    last_error = None
    result = None
    for attempt in range(3):
        prompt = base_prompt if attempt == 0 else (
            f"{base_prompt}\n\nPrevious attempt failed validation: {last_error}. Fix this strictly."
        )
        try:
            result = planner.invoke(prompt)
            break
        except Exception as exc:
            last_error = exc
    if result is None:
        raise RuntimeError(f"Storyboard generation failed after 3 attempts: {last_error}") from last_error

    data = result.model_dump()
    if not data.get("music_mood") and strategy.get("music_mood"):
        data["music_mood"] = strategy["music_mood"]
    if not data.get("music_prompt") and strategy.get("music_prompt"):
        data["music_prompt"] = strategy["music_prompt"]

    return {
        "messages": [AIMessage(content="Generated storyboard.", name="storyboard_agent")],
        "storyboard": data,
    }
