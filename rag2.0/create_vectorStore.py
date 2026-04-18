import pickle
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")

def load_knowledge(file_path):
    with open(file_path, "r", encoding="utf-8") as f:
        lines = f.readlines()
    return [line.strip() for line in lines if line.strip()]

def create_vector_store():
    knowledge = load_knowledge("knowledge.txt")
    embeddings = model.encode(knowledge)

    data = {
        "texts": knowledge,
        "embeddings": embeddings
    }

    with open("vector_store.pkl", "wb") as f:
        pickle.dump(data, f)

    print("✅ Vector store created successfully!")

if __name__ == "__main__":
    create_vector_store()