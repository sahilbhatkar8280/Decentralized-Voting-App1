// src/components/Navbar.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useWeb3 } from "../utils/Web3Context";

export default function Navbar({ isLightMode, toggleTheme }) {
  const { account, isAdmin, isConnected, isConnecting, connectWallet, disconnectWallet } = useWeb3();
  const location = useLocation();

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/vote", label: "Vote" },
    { to: "/results", label: "Results" },
    ...(isAdmin ? [{ to: "/admin", label: "Admin ⚡" }] : []),
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">🗳️</span>
        <span className="brand-name">VoteChain</span>
      </div>

      <div className="navbar-links">
        {navLinks.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={`nav-link ${isActive(link.to) ? "active" : ""}`}
          >
            {link.label}
          </Link>
        ))}
      </div>

      <div className="navbar-wallet">
        <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
          {isLightMode ? "🌙" : "☀️"}
        </button>
        {isConnected ? (
          <div className="wallet-info">
            <span className="wallet-dot connected" />
            <span className="wallet-address">
              {account?.slice(0, 6)}...{account?.slice(-4)}
            </span>
            {isAdmin && <span className="admin-badge">Admin</span>}
            <button className="btn-disconnect" onClick={disconnectWallet}>
              Disconnect
            </button>
          </div>
        ) : (
          <button
            className="btn-connect"
            onClick={connectWallet}
            disabled={isConnecting}
          >
            {isConnecting ? "Connecting..." : "Connect MetaMask"}
          </button>
        )}
      </div>
    </nav>
  );
}
