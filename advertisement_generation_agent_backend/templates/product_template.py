from templates.base_template import AdTemplate

PRODUCT_TEMPLATE = AdTemplate(
    name="product_template",
    scene_palettes={
        "hook": ((20, 24, 48), (255, 107, 107)),
        "reveal": ((15, 42, 52), (46, 196, 182)),
        "benefits": ((36, 24, 56), (255, 190, 11)),
        "cta": ((15, 23, 42), (56, 189, 248)),
    },
)
