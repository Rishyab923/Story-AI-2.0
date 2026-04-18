import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "./CreateStory.css";

export default function CreateStory() {
    const navigate = useNavigate();

    const cards = [
        {
            title: "Generate Script",
            icon: "✍️",
            desc: "Create full 8-page story scripts using AI",
            path: "/script-input",
        },
        {
            title: "Generate Images",
            icon: "🎨",
            desc: "Create visuals for each scene of your story",
            path: "/generate-images",
        },
        {
            title: "Generate BGM",
            icon: "🎵",
            desc: "Add background music to your story",
            path: "/generate-bgm",
        },
    ];

    return (
        <div className="create-container">
            <h1 className="create-title">
                🚀 Create Your Story
            </h1>

            <div className="create-grid">
                {cards.map((card, index) => (
                    <motion.div
                        key={index}
                        className="create-card"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate(card.path)}
                    >
                        <div className="create-icon">
                            {card.icon}
                        </div>

                        <h2>{card.title}</h2>

                        <p>{card.desc}</p>

                        <button className="create-btn">
                            Start →
                        </button>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}