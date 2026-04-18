import urllib.request

url = "https://gen.pollinations.ai/audio/upbeat%20music"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req) as response:
        with open("d:\\Story_AI\\out_audio.txt", "w", encoding="utf-8") as f:
            f.write(f"Status: {response.status}\n")
            f.write(f"Content-Type: {response.getheader('Content-Type')}\n")
except Exception as e:
    with open("d:\\Story_AI\\out_audio.txt", "w", encoding="utf-8") as f:
        f.write(f"Error: {str(e)}\n")
