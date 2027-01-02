from langgraph.graph import START, END, StateGraph
from agents.analysis_agent import analysis_node
from agents.coordinator_agent import coordinator_node
from agents.storyboard_agent import storyboard_node
from agents.strategy_agent import strategy_node
from graph.state import AdState


def build_graph():
    builder = StateGraph(AdState)

    builder.add_node("coordinator_agent", coordinator_node)
    builder.add_node("analysis_agent", analysis_node)
    builder.add_node("strategy_agent", strategy_node)
    builder.add_node("storyboard_agent", storyboard_node)

    builder.add_edge(START, "coordinator_agent")
    builder.add_conditional_edges(
        "coordinator_agent",
        lambda state: state["next_agent"],
        {
            "analysis_agent": "analysis_agent",
            "strategy_agent": "strategy_agent",
            "storyboard_agent": "storyboard_agent",
            "end": END,
        },
    )
    builder.add_edge("analysis_agent", "coordinator_agent")
    builder.add_edge("strategy_agent", "coordinator_agent")
    builder.add_edge("storyboard_agent", "coordinator_agent")

    return builder.compile()
