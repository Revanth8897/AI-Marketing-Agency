from templates.base_template import AdTemplate

BUSINESS_TEMPLATE = AdTemplate(
    name="business_template",
    scene_palettes={
        "hook": ((24, 24, 27), (212, 175, 55)),
        "reveal": ((28, 32, 38), (148, 163, 184)),
        "benefits": ((20, 33, 38), (45, 212, 191)),
        "cta": ((24, 24, 27), (212, 175, 55)),
    },
)
