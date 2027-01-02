
import asyncio
import json

from app.services.discovery.social_discovery import (
    discover_social_profiles
)


async def main():

    result = await discover_social_profiles(
        "https://www.tonesfashion.com/"
    )

    print(
        json.dumps(
            result,
            indent=4,
            ensure_ascii=False
        )
    )


if __name__ == "__main__":
    asyncio.run(main())
