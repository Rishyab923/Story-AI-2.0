from flask import Flask, request, jsonify
from flask_cors import CORS
from rag_engine import get_answer

app = Flask(__name__)
CORS(app)

# ==============================
# HEALTH CHECK
# ==============================
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "RAG API is running 🚀"
    })


# ==============================
# MAIN ASK API
# ==============================
@app.route("/ask", methods=["POST"])
def ask():
    try:
        data = request.get_json()

        if not data or "question" not in data:
            return jsonify({
                "error": "Question is required"
            }), 400

        question = data["question"].strip()

        if not question:
            return jsonify({
                "error": "Empty question"
            }), 400

        answer = get_answer(question)

        return jsonify({
            "question": question,
            "answer": answer
        })

    except Exception as e:
        return jsonify({
            "error": "Internal server error",
            "details": str(e)
        }), 500


# ==============================
# RUN SERVER
# ==============================
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)