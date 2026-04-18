import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";

import Welcome from "./pages/Welcome";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CreateStory from "./pages/CreateStory";
import MyStories from "./pages/MyStories";
import FilmDecision from "./pages/FilmDecision";
import ScriptInput from "./pages/ScriptInput";
import GenerateImage from "./pages/GenerateImage";
import GenerateBgm from "./pages/GenerateBgm";
import AskAI from "./pages/AskAI";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/create-story" element={<CreateStory />} />
        <Route path="/my-stories" element={<MyStories />} />
        <Route path="/film-decision" element={<FilmDecision />} />
        <Route path="/ask-ai" element={<AskAI />} />
        <Route path="/script-input" element={<ScriptInput />} />

        <Route path="/generate-images" element={<GenerateImage />} />
        <Route path="/generate-bgm" element={<GenerateBgm />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;