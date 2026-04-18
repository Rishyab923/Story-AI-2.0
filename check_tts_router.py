import urllib.request
import json
url = "https://router.huggingface.co/hf-inference/models/espnet/kan-bayashi_ljspeech_vits"
headers = {'Authorization': 'Bearer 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', 'Content-Type': 'application/json'}
req = urllib.request.Request(url, data=json.dumps({"inputs": "test"}).encode(), headers=headers)
try:
    with urllib.request.urlopen(req) as response:
        with open("d:\\Story_AI\\out4.txt", "w", encoding="utf-8") as f:
            f.write(f"Status: {response.status}\n")
except Exception as e:
    with open("d:\\Story_AI\\out4.txt", "w", encoding="utf-8") as f:
        f.write(f"Error: {str(e)}\n")
