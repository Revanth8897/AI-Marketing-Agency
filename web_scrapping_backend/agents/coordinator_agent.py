from graph.state import AgentState


def coordinator_node(state: AgentState) -> dict:
    pending = state.get("pending_urls") or []
    target_url = state.get("target_url") or ""
    business_type = state.get("business_type") or ""
    messages = state.get("messages", [])

    already_discovered = any(getattr(m, "name", None) == "discovery_agent" for m in messages)

    if target_url:
        return {"next_agent": "scraper_agent"}

    if pending:
        return {
            "target_url": pending[0],
            "pending_urls": pending[1:],
            "next_agent": "scraper_agent",
        }

    if business_type and not already_discovered:
        return {"next_agent": "discovery_agent"}

    return {"next_agent": "end"}
