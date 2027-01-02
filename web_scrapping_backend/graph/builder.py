from langgraph.graph import START, END, StateGraph
from agents.coordinator_agent import coordinator_node
from agents.discovery_agent import discovery_node
from agents.scraper_agent import scraper_node
from graph.state import AgentState


def build_graph():
    builder = StateGraph(AgentState)

    builder.add_node("coordinator_agent", coordinator_node)
    builder.add_node("discovery_agent", discovery_node)
    builder.add_node("scraper_agent", scraper_node)

    builder.add_edge(START, "coordinator_agent")
    builder.add_conditional_edges(
        "coordinator_agent",
        lambda state: state["next_agent"],
        {
            "discovery_agent": "discovery_agent",
            "scraper_agent": "scraper_agent",
            "end": END,
        },
    )
    builder.add_edge("discovery_agent", "coordinator_agent")
    builder.add_edge("scraper_agent", "coordinator_agent")

    return builder.compile()
