import pickle
import numpy as np
import subprocess
import os
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

model = SentenceTransformer("all-MiniLM-L6-v2")

# Load vector store
with open("vector_store.pkl", "rb") as f:
    data = pickle.load(f)

texts = data["texts"]
links = data["links"]
embeddings = data["embeddings"]

# Extract YouTube ID
def get_video_id(url):
    return url.split("v=")[-1]

# Download + convert to wav
def download_wav(youtube_url, output_path):
    temp_mp3 = "temp_audio.mp3"

    # Download
    subprocess.run([
        "yt-dlp",
        "-x",
        "--audio-format", "mp3",
        "-o", temp_mp3,
        youtube_url
    ], check=True)

    # Convert
    subprocess.run([
        "ffmpeg",
        "-y",
        "-i", temp_mp3,
        "-ar", "22050",
        "-ac", "1",
        output_path
    ], check=True)

    if os.path.exists(temp_mp3):
        os.remove(temp_mp3)
        

        
def search_and_generate_wav(query):
    query_embedding = model.encode([query])

    similarities = cosine_similarity(query_embedding, embeddings)
    best_idx = np.argmax(similarities)

    youtube_link = links[best_idx]
    text = texts[best_idx]

    wav_filename = f"output_{best_idx}.wav"
    wav_path = os.path.join("generated_audio", wav_filename)

    os.makedirs("generated_audio", exist_ok=True)

    if not os.path.exists(wav_path):
        download_wav(youtube_link, wav_path)

    return {
        "text": text,
        "wav_path": wav_path,
        "score": float(similarities[0][best_idx])
    }