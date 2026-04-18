import { useState } from "react"
import { motion } from "framer-motion"
import "./GenerateBgm.css"

export default function GenerateBgm() {

    const [text, setText] = useState("")
    const [file, setFile] = useState(null)
    const [loading, setLoading] = useState(false)
    const [bgms, setBgms] = useState([])
    const [dragActive, setDragActive] = useState(false)
    const [isListening, setIsListening] = useState(false)

    //-------------------------------------
    // FILE HANDLING
    //-------------------------------------

    const handleFile = (file) => {
        if (file) setFile(file)
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setDragActive(false)
        handleFile(e.dataTransfer.files[0])
    }

    const handleDragOver = (e) => {
        e.preventDefault()
        setDragActive(true)
    }

    const handleDragLeave = () => {
        setDragActive(false)
    }

    //-------------------------------------
    // EXTRACT TEXT
    //-------------------------------------

    const extractFile = async () => {

        if (!file) {
            alert("Upload file first")
            return
        }

        const formData = new FormData()
        formData.append("file", file)

        const res = await fetch("http://localhost:8080/api/upload-story-file", {
            method: "POST",
            body: formData
        })

        const data = await res.json()

        if (data.text) {
            setText(data.text)
        }
    }

    //-------------------------------------
    // GENERATE BGM
    //-------------------------------------

    const generateBgm = async () => {

        if (!text) {
            alert("Enter prompt")
            return
        }

        setLoading(true)

        try {
            const res = await fetch(
                `http://localhost:8000/generate-wav?query=${encodeURIComponent(text)}`
            )

            const blob = await res.blob()
            const url = URL.createObjectURL(blob)

            setBgms(prev => [...prev, { prompt: text, url }])
            setText("")

        } catch {
            alert("BGM failed")
        }

        setLoading(false)
    }

    //-------------------------------------
    // SAVE
    //-------------------------------------

    const saveBgm = async (audio) => {
        try {
            const blob = await fetch(audio.url).then(r => r.blob())

            const formData = new FormData()
            formData.append("title", audio.prompt || "Generated BGM")
            formData.append("type", "standalone_bgm")
            formData.append("bgm", blob, "bgm.wav")

            const token = localStorage.getItem("token")

            const res = await fetch("http://localhost:8080/api/stories/save", {
                method: "POST",
                headers: {
                    ...(token ? { "Authorization": `Bearer ${token}` } : {})
                },
                body: formData
            })

            if (res.ok) alert("Saved to My Stories!")
            else alert("Failed to save")

        } catch {
            alert("Error saving")
        }
    }

    //-------------------------------------
    // VOICE INPUT
    //-------------------------------------

    const handleVoiceInput = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
        if (!SpeechRecognition) {
            alert("Your browser does not support Speech Recognition.")
            return
        }

        const recognition = new SpeechRecognition()
        recognition.continuous = false
        recognition.interimResults = false

        recognition.onstart = () => setIsListening(true)
        recognition.onend = () => setIsListening(false)

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript
            setText((prev) => prev ? prev + " " + transcript : transcript)
        }

        recognition.start()
    }

    //-------------------------------------
    // UI
    //-------------------------------------

    return (
        <div className="bgm-container">

            <h1>🎵 Generate Background Music</h1>

            <motion.div
                className="bgm-box"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >

                <div className="input-group">
                    <textarea
                        placeholder="Enter BGM Description"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                    />
                    <button 
                        className={`voice-btn ${isListening ? "listening" : ""}`} 
                        onClick={handleVoiceInput}
                    >
                        {isListening ? "🔴 Listening..." : "🎤 Voice Input"}
                    </button>
                </div>

                {/* 🔥 DRAG & DROP */}
                <div
                    className={`upload-box ${dragActive ? "active" : ""}`}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                >
                    <p>
                        {file
                            ? `📄 ${file.name}`
                            : "⬆️ Drag & Drop or Click to Upload"}
                    </p>

                    <input
                        type="file"
                        onChange={(e) => handleFile(e.target.files[0])}
                    />
                </div>

                <button className="generate-btn" onClick={extractFile}>
                    Extract Text
                </button>

                <button className="generate-btn" onClick={generateBgm}>
                    {loading ? "Generating..." : "Generate BGM"}
                </button>

                <div className="audio-grid">

                    {bgms.map((audio, index) => (
                        <div key={index} className="audio-card">

                            <p className="prompt">{audio.prompt}</p>

                            <audio controls src={audio.url} />

                            <a href={audio.url} download={`bgm_${index}.wav`}>
                                Download
                            </a>

                            <button onClick={() => saveBgm(audio)}>
                                Save to My Stories
                            </button>

                        </div>
                    ))}

                </div>

            </motion.div>

        </div>
    )
}