from langchain_core.messages import AIMessage
from agents.base import get_llm
from graph.state import AdState
from schemas.strategy import CreativeStrategy


def strategy_node(state: AdState) -> dict:
    source = state["scraping_data"].get("source_website", {})
    analysis = state["analysis"]

    strategist = get_llm().with_structured_output(CreativeStrategy)
    result: CreativeStrategy = strategist.invoke(
        f"Create an original advertisement strategy for this customer using ONLY their "
        f"actual services, location, and strengths (do NOT copy competitor names or logos).\n\n"
        f"Rules:\n"
        f"- If this is a service provider / agency / consultancy, set template_type='service_template' "
        f"and use a service CTA (e.g. 'Book a Consultation', 'Get Started Today', 'Contact Us').\n"
        f"- If this is an e-commerce / retail / food shop, set template_type='product_template' or 'offer_template' "
        f"and use a shopping CTA (e.g. 'Shop Now', 'Order Today').\n"
        f"- Mention their real location ({source.get('location', '')}) and specific services in key_benefits.\n"
        f"- Choose music_mood from: energetic, upbeat, warm, corporate, luxury.\n\n"
        f"Customer Business:\n{source}\n\n"
        f"Market Analysis:\n{analysis}"
    )

    return {
        "messages": [AIMessage(content="Generated creative strategy.", name="strategy_agent")],
        "strategy": result.model_dump(),
    }
