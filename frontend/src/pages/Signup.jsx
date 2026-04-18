import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Signup.css";

export default function Signup() {
  const [data, setData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const nav = useNavigate();

  const handleSubmit = async () => {
    try {
      setLoading(true);

      await axios.post(
        "http://localhost:8080/api/auth/signup",
        data
      );

      alert("Signup Successful!");
      nav("/login");
    } catch (error) {
      console.error(error);
      alert("Signup failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-glass">

        <h1 className="signup-title">Story AI</h1>
        <h2 className="signup-subtitle">Create Account</h2>

        <input
          className="signup-input"
          placeholder="Full Name"
          onChange={(e) =>
            setData({ ...data, name: e.target.value })
          }
        />

        <input
          className="signup-input"
          placeholder="Email"
          onChange={(e) =>
            setData({ ...data, email: e.target.value })
          }
        />

        <input
          className="signup-input"
          type="password"
          placeholder="Password"
          onChange={(e) =>
            setData({ ...data, password: e.target.value })
          }
        />

        <button
          className="signup-btn"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Creating Account..." : "Signup"}
        </button>

        <p className="signup-footer">
          Already have an account?
          <span onClick={() => nav("/login")}>
            Login
          </span>
        </p>

      </div>
    </div>
  );
}