import { useState } from "react"
import { motion } from "framer-motion"
import "./GenerateImage.css"

export default function GenerateImage() {

    const [text, setText] = useState("")
    const [file, setFile] = useState(null)
    const [loading, setLoading] = useState(false)
    const [extractedText, setExtractedText] = useState("")
    const [images, setImages] = useState([])
    const [isListening, setIsListening] = useState(false)

    //-------------------------------------
    // FILE HANDLING
    //-------------------------------------

    const handleFile = (e) => {
        setFile(e.target.files[0])
    }

    const handleDrop = (e) => {
        e.preventDefault()

        if (e.dataTransfer.files.length > 0) {
            setFile(e.dataTransfer.files[0])
        }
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

        try {

            const res = await fetch(
                "http://localhost:8080/api/upload-story-file",
                {
                    method: "POST",
                    body: formData
                }
            )

            const data = await res.json()

            if (data.text) {
                setExtractedText(data.text)
                setText(data.text)
            }

        } catch {
            alert("Extraction failed")
        }
    }

    //-------------------------------------
    // GENERATE IMAGE
    //-------------------------------------

    const generateImage = async () => {

        const prompt = text

        if (!prompt) {
            alert("Enter prompt")
            return
        }

        setLoading(true)

        try {

            const res = await fetch(
                "http://localhost:8080/api/generate-image",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        prompt: prompt
                    })
                }
            )

            const data = await res.json()

            if (data.imageUrl) {

                setImages(prev => [
                    ...prev,
                    {
                        prompt: prompt,
                        url: data.imageUrl
                    }
                ])

                setText("")
            }

        } catch {
            alert("Image generation failed")
        }

        setLoading(false)
    }

    //-------------------------------------
    // SAVE TO MONGODB
    //-------------------------------------

    const saveImage = async (img) => {
        try {
            // Because img.url is likely a base64 string
            const blob = await fetch(img.url).then(r => r.blob());

            const formData = new FormData()
            formData.append("title", img.prompt || "Generated Image")
            formData.append("type", "standalone_image")
            formData.append("images", blob, "image.jpg")

            const token = localStorage.getItem("token")
            const res = await fetch("http://localhost:8080/api/stories/save", {
                method: "POST",
                headers: {
                    ...(token ? { "Authorization": `Bearer ${token}` } : {})
                },
                body: formData
            })

            if (res.ok) {
                alert("Saved to My Stories!")
            } else {
                alert("Failed to save to database")
            }
        } catch {
            alert("Failed to save to database")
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

        <div className="image-container">

            <h1>🎨 Generate AI Images</h1>

            <motion.div
                className="image-box"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >

                <div className="input-group">
                    <textarea
                        placeholder="Enter Image Description..."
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

                <div
                    className="drop-zone"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                >
                    Upload File
                    <input
                        type="file"
                        onChange={handleFile}
                    />
                </div>

                <button
                    className="extract-btn"
                    onClick={extractFile}
                >
                    Extract Text
                </button>

                <button
                    className="generate-btn"
                    onClick={generateImage}
                >
                    {loading ? "Generating..." : "Generate Image"}
                </button>

                {/* MULTIPLE IMAGES */}

                <div className="image-grid">

                    {images.map((img, index) => (

                        <div
                            key={index}
                            className="image-card"
                        >

                            <p className="prompt">
                                {img.prompt}
                            </p>

                            <img
                                src={img.url}
                                alt=""
                            />

                            <a
                                href={img.url}
                                download={`image_${index}.png`}
                            >
                                Download
                            </a>

                            <button
                                style={{ marginTop: '10px', background: '#e17055', color: 'white', padding: '8px', border: 'none', borderRadius: '8px', width: '100%', cursor: 'pointer' }}
                                onClick={() => saveImage(img)}
                            >
                                Save to My Stories
                            </button>

                        </div>

                    ))}

                </div>

            </motion.div>

        </div>

    )
}