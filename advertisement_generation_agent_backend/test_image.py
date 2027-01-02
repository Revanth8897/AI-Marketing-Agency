from services.image_generation_service import generate_scene_image


def main():
    prompt = (
        "A premium smartphone displayed on a luxury blue podium, "
        "modern ecommerce advertisement, cinematic studio lighting, "
        "realistic product photography, vertical composition"
    )
    result = generate_scene_image(
        prompt=prompt,
        width=512,
        height=896,
    )
    print("Generated image:", result)


if __name__ == "__main__":
    main()
