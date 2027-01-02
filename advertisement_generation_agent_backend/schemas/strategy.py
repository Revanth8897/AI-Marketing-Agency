from pydantic import BaseModel, Field


class CreativeStrategy(BaseModel):
    campaign_title: str = Field(description="Short title for the advertisement campaign")
    core_message: str = Field(description="Main selling message tailored to the customer's business")
    hook_line: str = Field(description="Opening 3-second attention hook")
    key_benefits: list[str] = Field(description="2-4 key benefits from the customer's services/reviews")
    template_type: str = Field(
        description="One of: product_template, service_template, offer_template, business_template"
    )
    cta_text: str = Field(description="Call to action text, e.g. 'Order Now'")
    music_mood: str = Field(
        default="upbeat",
        description="One of: energetic, upbeat, warm, corporate, luxury",
    )
    music_prompt: str = Field(
        default="",
        description="Short instrumental background music description matching the brand and industry",
    )
