import { useState } from "react";
import axios from "axios";
import "./FilmDecision.css";

export default function FilmDecision() {
    const [form, setForm] = useState({});
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const classifyPopularity = (score) => {
        if (score > 80)
            return { label: "🔥 Blockbuster", color: "#22c55e" };

        if (score > 60)
            return { label: "⭐ Hit", color: "#3b82f6" };

        if (score > 40)
            return { label: "⚠️ Average", color: "#facc15" };

        return { label: "❌ Flop", color: "#ef4444" };
    };

    const handleSubmit = async () => {
        setLoading(true);

        try {
            const numericForm = {
                ...form,
                budget: Number(form.budget),
                runtime: Number(form.runtime),
                adult: Number(form.adult),
            };

            // Revenue Prediction
            const revRes = await axios.post(
                "http://localhost:8080/api/predict-revenue",
                numericForm
            );

            if (revRes.data.error) {
                setResult({
                    error: "Revenue Error: " + revRes.data.error,
                });
                setLoading(false);
                return;
            }

            const revenueCrores =
                revRes.data.predicted_revenue_crores;

            const revenueUSD =
                (revenueCrores * 10000000) / 83;

            // Popularity Prediction
            const popRes = await axios.post(
                "http://localhost:8080/api/predict-popularity",
                {
                    ...numericForm,
                    revenue: revenueUSD,
                }
            );

            if (popRes.data.error) {
                setResult({
                    error:
                        "Popularity Error: " + popRes.data.error,
                });
                setLoading(false);
                return;
            }

            const popularity =
                popRes.data.predicted_popularity;

            const classification =
                classifyPopularity(popularity);

            setResult({
                revenue: `₹ ${revenueCrores} Crores`,
                popularity,
                label: classification.label,
                color: classification.color,
            });
        } catch (error) {
            console.error(error);
            setResult({
                error: "Prediction failed (Server Error)",
            });
        }

        setLoading(false);
    };

    return (
        <div className="film-container">
            <div className="film-glass">

                <h1 className="film-title">
                    🎬 Film Decision AI
                </h1>

                <div className="film-grid">

                    <input
                        name="budget"
                        placeholder="Budget"
                        onChange={handleChange}
                    />

                    <input
                        name="runtime"
                        placeholder="Runtime (minutes)"
                        onChange={handleChange}
                    />

                    <input
                        name="adult"
                        placeholder="Adult (0/1)"
                        onChange={handleChange}
                    />

                    <input
                        name="original_language"
                        placeholder="Original Language"
                        onChange={handleChange}
                    />

                    <input
                        name="spoken_language"
                        placeholder="Spoken Language"
                        onChange={handleChange}
                    />

                    <input
                        name="genres"
                        placeholder="Genres (comma separated)"
                        onChange={handleChange}
                    />

                    <input
                        name="production_companies"
                        placeholder="Production Companies"
                        onChange={handleChange}
                    />

                    <input
                        name="production_countries"
                        placeholder="Production Countries"
                        onChange={handleChange}
                    />

                </div>

                <button
                    className="film-btn"
                    onClick={handleSubmit}
                    disabled={loading}
                >
                    {loading
                        ? "Analyzing Movie..."
                        : "🚀 Predict Success"}
                </button>

                {result && !result.error && (
                    <div className="film-results">

                        <div className="film-card">
                            <h4>💰 Revenue</h4>
                            <h2 className="green">
                                {result.revenue}
                            </h2>
                        </div>

                        <div className="film-card">
                            <h4>📊 Popularity</h4>
                            <h2 className="blue">
                                {result.popularity}
                            </h2>
                        </div>

                        <div className="film-card">
                            <h4>🎯 Verdict</h4>
                            <h2
                                style={{
                                    color: result.color,
                                }}
                            >
                                {result.label}
                            </h2>
                        </div>

                    </div>
                )}

                {result && result.error && (
                    <h3 className="film-error">
                        {result.error}
                    </h3>
                )}

            </div>
        </div>
    );
}