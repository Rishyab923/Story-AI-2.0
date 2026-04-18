import pandas as pd
import numpy as np
from sentence_transformers import SentenceTransformer
import pickle

# Load dataset
df = pd.read_csv(r"D:\musiccaps_text_youtube.csv")

texts = df["text"].tolist()
youtube_links = df["youtube_link"].tolist()

# Load embedding model (free)
model = SentenceTransformer("all-MiniLM-L6-v2")

# Generate embeddings
embeddings = model.encode(texts, show_progress_bar=True)

# Save vector store
vector_store = {
    "texts": texts,
    "links": youtube_links,
    "embeddings": embeddings
}

with open("vector_store.pkl", "wb") as f:
    pickle.dump(vector_store, f)

print("✅ Vector store created successfully!")