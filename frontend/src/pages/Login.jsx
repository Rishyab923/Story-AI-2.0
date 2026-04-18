import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Login.css";

export default function Login() {
  const [data, setData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const nav = useNavigate();

  const handleSubmit = async () => {
    try {
      setLoading(true);

      const res = await axios.post(
        "http://localhost:8080/api/auth/login",
        data
      );

      if (res.data.token) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(res.data.user));
        nav("/dashboard");
      } else {
        alert(res.data);
      }
    } catch (error) {
      console.error(error);
      alert("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-glass">

        <h1 className="login-title">Story AI</h1>
        <h2 className="login-subtitle">Welcome Back</h2>

        <input
          className="login-input"
          placeholder="Email"
          onChange={(e) =>
            setData({ ...data, email: e.target.value })
          }
        />

        <input
          className="login-input"
          type="password"
          placeholder="Password"
          onChange={(e) =>
            setData({ ...data, password: e.target.value })
          }
        />

        <button
          className="login-btn"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="login-footer">
          Don't have an account?
          <span onClick={() => nav("/signup")}>
            Sign up
          </span>
        </p>

      </div>
    </div>
  );
}