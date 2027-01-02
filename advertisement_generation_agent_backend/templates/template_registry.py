from templates.base_template import AdTemplate
from templates.business_template import BUSINESS_TEMPLATE
from templates.offer_template import OFFER_TEMPLATE
from templates.product_template import PRODUCT_TEMPLATE
from templates.service_template import SERVICE_TEMPLATE

_TEMPLATES: dict[str, AdTemplate] = {
    "product_template": PRODUCT_TEMPLATE,
    "service_template": SERVICE_TEMPLATE,
    "offer_template": OFFER_TEMPLATE,
    "business_template": BUSINESS_TEMPLATE,
}


def get_template(template_type: str) -> AdTemplate:
    return _TEMPLATES.get(template_type, PRODUCT_TEMPLATE)
