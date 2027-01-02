from pydantic import BaseModel, Field


class AdAnalysis(BaseModel):
    industry: str = Field(description="Industry or niche of the business")
    target_audience: str = Field(description="Primary target customer profile")
    common_hooks: list[str] = Field(description="Top 3-5 attention-grabbing marketing hooks")
    visual_styles: list[str] = Field(description="Recommended visual styles (e.g. Warm, Traditional, Premium)")
    common_cta: str = Field(description="Best call-to-action (e.g. Order Now, Shop Today)")
    recommended_duration: int = Field(default=15, description="Recommended ad length in seconds")
    creative_opportunities: list[str] = Field(description="3-5 differentiators based on services and reviews")
