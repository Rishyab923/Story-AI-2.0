import logging
from huggingface_hub import InferenceClient

logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger()
logger.setLevel(logging.DEBUG)

fh = logging.FileHandler("d:\\Story_AI\\check_hf_sdk_out.txt", mode="w", encoding="utf-8")
fh.setLevel(logging.DEBUG)
logger.addHandler(fh)

try:
    client = InferenceClient(api_key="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")
    # Actually just call an arbitrary method to see the base URL or do text_to_image
    print(client.post(json={"inputs": "fast upbeat music"}, model="facebook/musicgen-small", task="text-to-audio"))
    logger.debug("Success post")
except Exception as e:
    logger.debug(f"Error: {e}")
