import { useEffect, useRef, useState } from "react";
import "./AskAI.css";

export default function AskAI() {
    const [question, setQuestion] = useState("");
    const [chat, setChat] = useState([]);
    const [loading, setLoading] = useState(false);

    const chatEndRef = useRef(null);
    const recognitionRef = useRef(null);

    // Auto scroll
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chat, loading]);

    // ==============================
    // TEXT-TO-SPEECH (AI VOICE)
    // ==============================
    const speak = (text) => {
        const speech = new SpeechSynthesisUtterance(text);
        speech.lang = "en-US";
        speech.rate = 1;
        speech.pitch = 1;
        window.speechSynthesis.speak(speech);
    };

    // ==============================
    // SPEECH-TO-TEXT (VOICE INPUT)
    // ==============================
    const startVoiceInput = () => {
        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            alert("Voice input not supported in this browser");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = "en-US";
        recognition.interimResults = false;

        recognition.onresult = (event) => {
            const text = event.results[0][0].transcript;
            setQuestion(text);
        };

        recognition.start();
        recognitionRef.current = recognition;
    };

    // ==============================
    // STREAMING EFFECT (FAKE STREAM)
    // ==============================
    const streamText = (text, callback) => {
        const words = text.split(" ");
        let current = "";

        let i = 0;

        const interval = setInterval(() => {
            if (i < words.length) {
                current += words[i] + " ";
                callback(current);
                i++;
            } else {
                clearInterval(interval);
            }
        }, 40); // speed of streaming
    };

    // ==============================
    // ASK AI
    // ==============================
    const askAI = async () => {
        if (!question.trim() || loading) return;

        const userMsg = {
            type: "user",
            text: question,
        };

        setChat((prev) => [...prev, userMsg]);

        const currentQuestion = question;
        setQuestion("");
        setLoading(true);

        try {
            const res = await fetch("http://localhost:5001/ask", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ question: currentQuestion }),
            });

            const data = await res.json();

            const aiMessageIndex = chat.length + 1;

            // add empty AI message first
            setChat((prev) => [
                ...prev,
                { type: "ai", text: "" },
            ]);

            // STREAM RESPONSE WORD BY WORD
            streamText(data.answer || "No response", (streamedText) => {
                setChat((prev) => {
                    const updated = [...prev];
                    updated[updated.length - 1] = {
                        type: "ai",
                        text: streamedText,
                    };
                    return updated;
                });
            });

            // speak after delay
            setTimeout(() => {
                speak(data.answer || "");
            }, 800);

        } catch (error) {
            setChat((prev) => [
                ...prev,
                {
                    type: "ai",
                    text: "⚠️ Error connecting to AI server.",
                },
            ]);
        }

        setLoading(false);
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            askAI();
        }
    };

    return (
        <div className="ai-page">

            {/* HEADER */}
            <div className="ai-header">
                <h2>🤖 AI Story Assistant</h2>
                <p>Chat + Voice + Smart Story Generator</p>
            </div>

            {/* CHAT */}
            <div className="chat-box">

                {chat.length === 0 && (
                    <div className="empty-state">
                        🎬 Ask me to generate stories, scripts, characters...
                    </div>
                )}

                {chat.map((msg, i) => (
                    <div key={i} className={`msg-wrapper ${msg.type}`}>
                        <div className={`msg ${msg.type}`}>
                            {msg.text}
                        </div>
                    </div>
                ))}

                {loading && (
                    <div className="msg-wrapper ai">
                        <div className="msg ai typing">
                            AI is thinking<span className="dots">...</span>
                        </div>
                    </div>
                )}

                <div ref={chatEndRef} />
            </div>

            {/* INPUT */}
            <div className="input-box">

                {/* VOICE BUTTON */}
                <button
                    onClick={startVoiceInput}
                    style={{
                        background: "#ff6b6b",
                    }}
                >
                    🎤
                </button>

                <input
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask AI about stories..."
                />

                <button onClick={askAI} disabled={loading}>
                    {loading ? "..." : "Ask"}
                </button>

            </div>

        </div>
    );
}