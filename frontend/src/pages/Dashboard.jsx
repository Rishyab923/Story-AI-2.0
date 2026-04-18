import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "./Dashboard.css";

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  const nav = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    nav("/login");
  };

  const cards = [
    {
      title: "Create Story",
      desc: "Generate AI cinematic scripts",
      path: "/create-story",
      emoji: "🎬",
    },
    {
      title: "My Stories",
      desc: "View saved AI stories",
      path: "/my-stories",
      emoji: "📚",
    },
    {
      title: "Film Decision",
      desc: "Predict story success",
      path: "/film-decision",
      emoji: "📊",
    },
    {
      title: "Ask AI Assistant",
      desc: "Chat with AI knowledge engine",
      path: "/ask-ai",
      emoji: "🤖",
      highlight: true,
    },
  ];

  return (
    <div className="dashboard-container">

      <div className="dashboard-glass">

        {/* HEADER */}
        <div className="dashboard-header">

          <div>
            <h1 className="dashboard-title">
              Welcome, {user?.name || "User"} 👋
            </h1>

            <p className="dashboard-email">
              {user?.email || "No email found"}
            </p>
          </div>

          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>

        {/* GRID */}
        <div className="dashboard-grid">

          {cards.map((card, i) => (
            <motion.div
              key={i}
              className={`dashboard-card ${card.highlight ? "highlight" : ""}`}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => nav(card.path)}
            >
              <div className="card-emoji">{card.emoji}</div>

              <h3>{card.title}</h3>
              <p>{card.desc}</p>

              {card.highlight && (
                <span className="badge">AI</span>
              )}
            </motion.div>
          ))}

        </div>

      </div>
    </div>
  );
}