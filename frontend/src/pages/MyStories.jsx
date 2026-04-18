import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import "./MyStories.css"

export default function MyStories() {

    const [stories, setStories] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchStories()
    }, [])

    const fetchStories = async () => {
        try {
            const token = localStorage.getItem("token")
            const res = await fetch("http://localhost:8080/api/stories", {
                headers: {
                    "Authorization": token ? `Bearer ${token}` : ""
                }
            })
            const data = await res.json()
            setStories(data)
        } catch (e) {
            console.error("Failed to fetch stories", e)
        }
        setLoading(false)
    }

    const API_URL = "http://localhost:8080"

    const NarrationPlayer = ({ text }) => {
        const [isPlaying, setIsPlaying] = useState(false);

        const playNarration = () => {
            if (!text) return;
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = "en-US";
            utterance.rate = 1;

            utterance.onstart = () => setIsPlaying(true);
            utterance.onend = () => setIsPlaying(false);
            utterance.onerror = () => setIsPlaying(false);

            window.speechSynthesis.speak(utterance);
        }

        const stopNarration = () => {
            window.speechSynthesis.cancel();
            setIsPlaying(false);
        }

        return (
            <div className="narrate-controls">
                <button
                    className="narrate-btn"
                    onClick={playNarration}
                    disabled={isPlaying}
                >
                    {isPlaying ? "🔊 Playing..." : "▶️ Play Narration"}
                </button>
                <button
                    className={`narrate-btn stop ${!isPlaying ? 'disabled' : ''}`}
                    onClick={stopNarration}
                    disabled={!isPlaying}
                >
                    ⏹️ Stop
                </button>
            </div>
        );
    }

    return (
        <div className="my-stories-container">
            <h1 className="page-title">📚 My Library</h1>

            {loading ? (
                <div className="loading">Loading your creations...</div>
            ) : stories.length === 0 ? (
                <div className="empty-state">You haven't saved any stories, images, or BGM yet!</div>
            ) : (
                <div className="stories-grid">
                    {stories.map(item => (
                        <motion.div
                            key={item.id}
                            className="story-card glass"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <div className="card-header">
                                <h3>{item.title || "Untitled"}</h3>
                                <span className={`badge ${item.type}`}>
                                    {item.type === "full_story" ? "📝 Script" :
                                        item.type === "standalone_image" ? "🖼️ Image" : "🎵 BGM"}
                                </span>
                            </div>

                            <p className="date-text">
                                {new Date(item.createdAt).toLocaleDateString()}
                            </p>

                            <div className="card-content">

                                {/* If it's a script */}
                                {item.scriptPath && (
                                    <div className="script-section">
                                        <a className="download-btn" href={`${API_URL}${item.scriptPath}`} target="_blank" rel="noreferrer">
                                            📄 View / Download Script
                                        </a>
                                        {item.scriptText && (
                                            <NarrationPlayer text={item.scriptText} />
                                        )}
                                    </div>
                                )}

                                {/* If it has images */}
                                {item.imagePaths && item.imagePaths.length > 0 && (
                                    <div className="image-preview">
                                        {item.imagePaths.map((imgPath, idx) => (
                                            <div key={idx} className="img-wrapper">
                                                <img src={`${API_URL}${imgPath}`} alt="Generated visual" />
                                                <a className="download-overlay" href={`${API_URL}${imgPath}`} download target="_blank" rel="noreferrer">
                                                    Download
                                                </a>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* If it has BGM */}
                                {item.bgmPath && (
                                    <div className="audio-player">
                                        <audio controls src={`${API_URL}${item.bgmPath}`} />
                                    </div>
                                )}

                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    )
}