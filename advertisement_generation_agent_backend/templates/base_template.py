from dataclasses import dataclass, field


@dataclass(frozen=True)
class AdTemplate:
    name: str
    scene_palettes: dict[str, tuple[tuple[int, int, int], tuple[int, int, int]]] = field(
        default_factory=dict
    )
    text_color: tuple[int, int, int] = (255, 255, 255)
    subtext_color: tuple[int, int, int] = (203, 213, 225)
    show_scene_badge: bool = True
