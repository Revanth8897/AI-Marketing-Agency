from templates.base_template import AdTemplate

OFFER_TEMPLATE = AdTemplate(
    name="offer_template",
    scene_palettes={
        "hook": ((48, 16, 24), (244, 63, 94)),
        "reveal": ((46, 24, 16), (249, 115, 22)),
        "benefits": ((42, 34, 16), (250, 204, 21)),
        "cta": ((48, 16, 24), (251, 113, 133)),
    },
)
