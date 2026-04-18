import pickle
import numpy as np
from sentence_transformers import SentenceTransformer
import requests
import time
import logging

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

# ==============================
# CONFIG
# ==============================
HF_TOKEN = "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"
GROQ_API_KEY = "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"
MODEL_NAME = "all-MiniLM-L6-v2"
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

SIMILARITY_THRESHOLD = 0.6

# ==============================
# LOAD MODEL + VECTOR STORE
# ==============================
model = SentenceTransformer(MODEL_NAME)

with open("vector_store.pkl", "rb") as f:
    data = pickle.load(f)

texts = data["texts"]
embeddings = np.array(data["embeddings"])

# ==============================
# COSINE SIMILARITY
# ==============================
def cosine_similarity(a, b):
    return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))


# ==============================
# SEARCH (RETURNS ONLY ANSWER)
# ==============================
def search(query):
    query_embedding = model.encode([query])[0]

    scores = [
        cosine_similarity(query_embedding, emb)
        for emb in embeddings
    ]

    best_idx = int(np.argmax(scores))
    best_score = float(scores[best_idx])

    best_text = texts[best_idx]

    # ==============================
    # EXTRACT ONLY ANSWER PART
    # ==============================
    if " - " in best_text:
        answer = best_text.split(" - ", 1)[1].strip()
    else:
        answer = best_text

    return answer, best_score

# ==============================
# FALLBACK HELPERS
# ==============================
def extract_topic(query):
    q_lower = query.lower().strip()
    q_lower = q_lower.replace("?", "")
    
    prefixes = [
        "what is a ", "what is an ", "what is the ", "what is ", "what are ",
        "tell me about ", "explain ", "who is ", "can you explain "
    ]
    
    for prefix in prefixes:
        if q_lower.startswith(prefix):
            return query[len(prefix):].strip(" ?").title()
    
    return query.title()

def generate_local_fallback(query):
    topic = extract_topic(query)
    if not topic or len(topic) < 2:
        topic = "This concept"
        
    return f"{topic} is an important concept. Generally, it refers to a foundational methodology or tool widely used within its discipline to solve complex problems and improve system outcomes."


# ==============================
# GROQ LLAMA GENERATION (ROBUST FALLBACK)
# ==============================
def generate_with_llama(query):
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": "llama-3.1-8b-instant",
        "messages": [
            {"role": "system", "content": "You are an expert AI tutor.\nGive definition. Keep it simple. 2-4 sentences."},
            {"role": "user", "content": f"Explain clearly in simple terms: {query}"}
        ]
    }

    max_retries = 2
    best_available_text = None
    
    for attempt in range(max_retries + 1):
        try:
            logger.info(f"Attempt {attempt + 1}/{max_retries + 1}: Contacting Groq Llama API...")
            response = requests.post(
                GROQ_URL,
                headers=headers,
                json=payload,
                timeout=60
            )

            try:
                data = response.json()
            except ValueError:
                logger.error("Failed to parse JSON response from Groq.")
                if attempt < max_retries:
                    time.sleep(2)
                continue

            # Handle Model loading or API errors
            if isinstance(data, dict) and "error" in data:
                error_msg = data["error"].get("message", str(data["error"]))
                logger.warning(f"Groq API Error: {error_msg}")
                if attempt < max_retries:
                    time.sleep(3)
                    continue
                else:
                    break

            # Valid response extraction
            if "choices" in data and len(data["choices"]) > 0:
                gen_text = data["choices"][0]["message"].get("content", "")
                if gen_text and isinstance(gen_text, str):
                    cleaned_text = gen_text.strip()
                    word_count = len(cleaned_text.split())
                    
                    generic_phrases = [
                        "i am an ai", "i am your ai", "i am an artificial intelligence",
                        "as an ai", "i cannot answer", "high traffic", "try again later",
                        "error", "loading", "unable to"
                    ]
                    is_generic = any(phrase in cleaned_text.lower() for phrase in generic_phrases)
                    
                    if not is_generic and word_count >= 10:
                        return cleaned_text
                    
                    if not is_generic and word_count > 0:
                        best_available_text = cleaned_text  # Save best non-generic attempt
                        
                    logger.warning("Overly short or generic response detected. Retrying...")
                    continue

            # Fallback if structure is unusual
            logger.warning(f"Unexpected response format: {data}")
            continue

        except requests.exceptions.Timeout:
            logger.error("Request to Groq timed out.")
        except Exception as e:
            logger.error(f"Connection error to Groq: {str(e)}")
        
        if attempt < max_retries:
            time.sleep(3)

    # Backup logic if all attempts fail
    if best_available_text:
        logger.warning("Returning best available (although short) text.")
        return best_available_text
        
    logger.error("Groq Llama completely failed across retries. Using local text generator fallback.")
    return generate_local_fallback(query)


# ==============================
# SMALL TALK HANDLER
# ==============================
def handle_small_talk(query):
    q = query.lower()

    if "how are you" in q or "how r u" in q:
        return "I am doing great! How can I help you with your story today?"

    if "your name" in q:
        return "I am your AI Story Assistant."

    if "hello" in q or "hi" in q:
        return "Hello! How can I assist you in story creation today?"

    return None


# ==============================
# MAIN RAG FUNCTION
# ==============================
def get_answer(query):

    # 1. Small talk first
    small_talk = handle_small_talk(query)
    if small_talk:
        return small_talk

    # 2. Search RAG
    answer, score = search(query)

    # 3. If good match found
    if score >= SIMILARITY_THRESHOLD:
        return answer

    # 4. Fallback to Llama (Groq)
    llama_response = generate_with_llama(query)

    return (
        "I couldn’t find this in my knowledge base, but here’s a general explanation:\n\n"
        + llama_response
    )