from gradio_client import Client

try:
    client = Client("haoheliu/AudioLDM2")
    result = client.predict(
        text="A fast upbeat background track",
        negative_prompt="",
        duration=5,
        guidance_scale=3.5,
        random_seed=42,
        n_candidates=3,
        api_name="/predict"
    )
    with open("d:\\Story_AI\\check_gradio_audioldm2.txt", "w", encoding="utf-8") as f:
        f.write(f"Success: {result}\n")
except Exception as e:
    with open("d:\\Story_AI\\check_gradio_audioldm2.txt", "w", encoding="utf-8") as f:
        f.write(f"Error: {e}\n")
