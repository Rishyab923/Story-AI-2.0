import urllib.request
import urllib.error
import json

url = "https://router.huggingface.co/hf-inference/models/facebook/musicgen-small"
headers = {
    'Authorization': 'Bearer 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',
    'Content-Type': 'application/json'
}
data = json.dumps({"inputs": "fast upbeat background music"}).encode('utf-8')

req = urllib.request.Request(url, data=data, headers=headers)
try:
    with urllib.request.urlopen(req) as response:
        print("Status:", response.status)
        print("Success:", response.read().decode('utf-8')[:100])
except urllib.error.HTTPError as e:
    print("HTTP Error:", e.code)
    print("Response string:", e.read().decode('utf-8'))
except Exception as e:
    print("Error:", str(e))
