// src/pages/Home.jsx
import React from "react";
import { Link } from "react-router-dom";
import { useWeb3 } from "../utils/Web3Context";
import { useAllElections } from "../hooks/useElection";
import ElectionStatus from "../components/ElectionStatus";

export default function Home() {
  const { isConnected, connectWallet, account, isAdmin } = useWeb3();
  const { elections, loading } = useAllElections();

  const activeCount  = elections.filter((e) => e.isActive).length;
  const endedCount   = elections.filter((e) => e.isEnded).length;
  const pendingCount = elections.filter((e) => !e.isActive && !e.isEnded).length;

  return (
    <div className="page home-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-glow" />
        <div className="hero-content">
          <h1 className="hero-title">
            Decentralized <span className="gradient-text">Voting</span>
          </h1>
          <p className="hero-subtitle">
            Transparent, tamper-proof elections secured by blockchain technology.
            One wallet, one vote. Forever on-chain.
          </p>

          {isConnected ? (
            <div className="hero-cta-group">
              <Link to="/vote" className="btn btn-primary">
                🗳️ Vote Now
              </Link>
              <Link to="/results" className="btn btn-secondary">
                📊 See Results
              </Link>
            </div>
          ) : (
            <button className="btn btn-primary" onClick={connectWallet}>
              🦊 Connect MetaMask to Begin
            </button>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="stat-card">
          <div className="stat-number">{elections.length}</div>
          <div className="stat-label">Total Elections</div>
        </div>
        <div className="stat-card">
          <div className="stat-number green">{activeCount}</div>
          <div className="stat-label">Active Now</div>
        </div>
        <div className="stat-card">
          <div className="stat-number blue">{elections.reduce((a, e) => a + e.totalVotes, 0)}</div>
          <div className="stat-label">Votes Cast</div>
        </div>
        <div className="stat-card">
          <div className="stat-number gray">{endedCount}</div>
          <div className="stat-label">Completed</div>
        </div>
      </section>

      {/* Elections list */}
      <section className="elections-section">
        <div className="section-header">
          <h2>Elections</h2>
          {isAdmin && (
            <Link to="/admin" className="btn btn-sm btn-accent">
              + Create Election
            </Link>
          )}
        </div>

        {loading ? (
          <div className="loading-spinner">Loading elections...</div>
        ) : elections.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🗳️</span>
            <p>No elections yet.{isAdmin ? " Create one from the Admin Panel." : ""}</p>
          </div>
        ) : (
          <div className="election-grid">
            {elections.map((e) => (
              <div key={e.id} className="election-card">
                <div className="election-card-header">
                  <h3>{e.name}</h3>
                  <ElectionStatus election={e} />
                </div>
                <div className="election-meta">
                  <span>🧑‍💼 {e.candidateCount} candidates</span>
                  <span>🗳️ {e.totalVotes} votes</span>
                </div>
                <div className="election-card-actions">
                  {e.isActive && (
                    <Link to={`/vote/${e.id}`} className="btn btn-sm btn-primary">
                      Vote
                    </Link>
                  )}
                  <Link to={`/results/${e.id}`} className="btn btn-sm btn-secondary">
                    Results
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="how-it-works">
        <h2>How It Works</h2>
        <div className="steps">
          {[
            { icon: "🦊", title: "Connect Wallet", desc: "Link your MetaMask wallet to authenticate your identity on the blockchain." },
            { icon: "🗳️", title: "Cast Your Vote", desc: "Choose your candidate and submit a single signed transaction." },
            { icon: "🔒", title: "Immutable Record", desc: "Your vote is permanently stored on-chain — transparent and tamper-proof." },
            { icon: "📊", title: "Live Results", desc: "Watch vote tallies update in real-time as the election progresses." },
          ].map((step, i) => (
            <div key={i} className="step-card">
              <div className="step-icon">{step.icon}</div>
              <h4>{step.title}</h4>
              <p>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
