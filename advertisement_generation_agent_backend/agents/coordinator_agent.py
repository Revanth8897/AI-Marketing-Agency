from graph.state import AdState


def coordinator_node(state: AdState) -> dict:
    if not state.get("analysis"):
        return {"next_agent": "analysis_agent"}
    if not state.get("strategy"):
        return {"next_agent": "strategy_agent"}
    if not state.get("storyboard"):
        return {"next_agent": "storyboard_agent"}
    return {"next_agent": "end"}
