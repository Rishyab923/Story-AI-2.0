from gradio_client import Client
import json

try:
    client = Client("facebook/MusicGen")
    result = client.predict(
        model_version="melody",
        text="A fast upbeat background track",
        melody="",
        duration=5,
        top_k=250,
        top_p=0,
        temperature=1,
        classifier_free_guidance=3,
        api_name="/predict"
    )
    print("Success:", result)
except Exception as e:
    print("Error:", e)
