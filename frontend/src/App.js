// src/App.js
import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { Web3Provider } from "./utils/Web3Context";
import Navbar from "./components/Navbar";
import Home    from "./pages/Home";
import Vote    from "./pages/Vote";
import Results from "./pages/Results";
import Admin   from "./pages/Admin";

import "./App.css";

export default function App() {
  const [isLightMode, setIsLightMode] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "light") {
      setIsLightMode(true);
      document.body.classList.add("theme-light");
    }
  }, []);

  const toggleTheme = () => {
    setIsLightMode((prev) => {
      const newMode = !prev;
      if (newMode) {
        document.body.classList.add("theme-light");
        localStorage.setItem("theme", "light");
      } else {
        document.body.classList.remove("theme-light");
        localStorage.setItem("theme", "dark");
      }
      return newMode;
    });
  };

  return (
    <Web3Provider>
      <Router>
        <div className="app">
          <Navbar isLightMode={isLightMode} toggleTheme={toggleTheme} />
          <main className="main-content">
            <Routes>
              <Route path="/"           element={<Home />} />
              <Route path="/vote"       element={<Vote />} />
              <Route path="/vote/:id"   element={<Vote />} />
              <Route path="/results"    element={<Results />} />
              <Route path="/results/:id" element={<Results />} />
              <Route path="/admin"      element={<Admin />} />
            </Routes>
          </main>
          <footer className="footer">
            <p>VoteChain — Secured by Ethereum Blockchain</p>
          </footer>
        </div>

        {/* Global toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#1a1f2e",
              color: "#e2e8f0",
              border: "1px solid #2d3748",
              borderRadius: "12px",
              fontSize: "0.9rem",
            },
          }}
        />
      </Router>
    </Web3Provider>
  );
}
