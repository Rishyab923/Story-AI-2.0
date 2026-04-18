import urllib.request
import json
url = "https://archive.org/metadata/Audionautix_Acoustic-9870"
req = urllib.request.Request(url)
with urllib.request.urlopen(req) as response:
    data = json.loads(response.read().decode())
    for file in data.get("files", []):
        if file.get("format") == "VBR MP3" or file.get("name", "").endswith(".mp3"):
            print("Found mp3:", file["name"])
