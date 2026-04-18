import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import "./Welcome.css";

export default function Welcome() {

  const nav = useNavigate();
  const [page, setPage] = useState(0);

  const next = () => setPage((p) => Math.min(p + 1, 4));
  const prev = () => setPage((p) => Math.max(p - 1, 0));

  const pages = [

    // PAGE 1
    (
      <div className="welcome-glass">
        <h1 className="welcome-title">🎬 Story AI Platform</h1>

        <p className="welcome-subtitle">
          Design and Development of a Story Planning Platform powered by AI.
        </p>

        <p className="welcome-desc">
          Transform simple ideas into powerful cinematic stories.
        </p>
      </div>
    ),

    // PAGE 2
    (
      <div className="feature-box">
        <h2>✨ AI Content Generation</h2>

        <p>Generate scripts, images & music instantly.</p>

        <ul>
          <li>📜 Script Writing</li>
          <li>🖼️ AI Images</li>
          <li>🎵 Background Music</li>
        </ul>
      </div>
    ),

    // PAGE 3
    (
      <div className="feature-box">
        <h2>🎮 Interactive Decisions</h2>

        <p>Story changes based on your choices.</p>

        <ul>
          <li>⚔️ Kill character</li>
          <li>🛡️ Save character</li>
          <li>🔥 Destroy world</li>
        </ul>
      </div>
    ),

    // PAGE 4
    (
      <div className="feature-box">
        <h2>🌍 Multi-Language</h2>

        <p>Translate stories instantly.</p>

        <ul>
          <li>🇮🇳 Kannada</li>
          <li>🇮🇳 Hindi</li>
          <li>🌐 Global reach</li>
        </ul>
      </div>
    ),

    // PAGE 5 (FINAL)
    (
      <div className="welcome-glass">
        <h2 className="start-title">🚀 Start Your Journey</h2>

        <div className="welcome-buttons">
          <button className="login-btn" onClick={() => nav("/login")}>
            Login
          </button>

          <button className="signup-btn" onClick={() => nav("/signup")}>
            Signup
          </button>
        </div>
      </div>
    )
  ];

  return (
    <div className="welcome-container">

      {/* SKIP BUTTON */}
      {page < pages.length - 1 && (
        <button className="skip-btn" onClick={() => nav("/login")}>
          Skip
        </button>
      )}

      {/* PAGE CONTENT */}
      <AnimatePresence mode="wait">
        <motion.div
          key={page}
          className="page"
          initial={{ opacity: 0, x: 80 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -80 }}
          transition={{ duration: 0.5 }}
        >
          {pages[page]}
        </motion.div>
      </AnimatePresence>

      {/* NAVIGATION */}
      <div className="nav-buttons">

        {page > 0 && (
          <button className="nav-btn" onClick={prev}>
            ⬅ Prev
          </button>
        )}

        {page < pages.length - 1 && (
          <button className="nav-btn next" onClick={next}>
            Next ➡
          </button>
        )}

      </div>

      {/* PROGRESS DOTS */}
      <div className="dots">
        {pages.map((_, i) => (
          <span key={i} className={i === page ? "active" : ""}></span>
        ))}
      </div>

    </div>
  );
}