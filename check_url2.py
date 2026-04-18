import urllib.request
import urllib.error
import json

url = "https://router.huggingface.co/models/facebook/musicgen-small"
headers = {
    'Authorization': 'Bearer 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',
    'Content-Type': 'application/json'
}
data = json.dumps({"inputs": "fast upbeat background music"}).encode('utf-8')

req = urllib.request.Request(url, data=data, headers=headers)
with open("d:\\Story_AI\\out_python2.txt", "w", encoding="utf-8") as f:
    try:
        with urllib.request.urlopen(req) as response:
            f.write(f"Status: {response.status}\n")
            f.write(f"Success: {response.read().decode('utf-8')[:100]}\n")
    except urllib.error.HTTPError as e:
        f.write(f"HTTP Error: {e.code}\n")
        f.write(f"Response string: {e.read().decode('utf-8')}\n")
    except Exception as e:
        f.write(f"Error: {str(e)}\n")
