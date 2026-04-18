from gradio_client import Client

try:
    client = Client("facebook/MusicGen")
    result = client.predict(
        model_version="melody",
        text="A fast upbeat background track",
        melody=None,
        duration=5,
        top_k=250,
        top_p=0,
        temperature=1,
        classifier_free_guidance=3,
        api_name="/predict"
    )
    with open("d:\\Story_AI\\check_gradio_out.txt", "w", encoding="utf-8") as f:
        f.write(f"Success: {result}\n")
except Exception as e:
    with open("d:\\Story_AI\\check_gradio_out.txt", "w", encoding="utf-8") as f:
        f.write(f"Error: {e}\n")
