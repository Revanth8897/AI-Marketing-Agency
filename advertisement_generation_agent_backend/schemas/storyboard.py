from typing import Literal
from pydantic import BaseModel, Field, model_validator


class Scene(BaseModel):
    scene_id: int
    duration: int = Field(ge=1, description="Scene duration in seconds")
    scene_type: Literal["hook", "reveal", "benefits", "cta"]
    headline: str
    subtext: str = ""
    visual_prompt: str = Field(min_length=1)
    animation: Literal["zoom_in", "slide_in", "fade_in", "scale_up"] = "fade_in"
    voiceover: str = ""


class Storyboard(BaseModel):
    duration: int = 15
    aspect_ratio: Literal["9:16", "16:9", "1:1"] = "9:16"
    template_type: str
    music_mood: str = "upbeat"
    music_prompt: str = ""
    scenes: list[Scene] = Field(min_length=4, max_length=4)

    @model_validator(mode="after")
    def validate_scenes(self):
        total = sum(scene.duration for scene in self.scenes)
        if total != self.duration:
            raise ValueError(
                f"Scene duration total ({total}) does not match storyboard duration ({self.duration})"
            )
        expected = ["hook", "reveal", "benefits", "cta"]
        actual = [scene.scene_type for scene in self.scenes]
        if actual != expected:
            raise ValueError(f"Invalid scene sequence {actual}, expected {expected}")
        return self
