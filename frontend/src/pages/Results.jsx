// src/pages/Results.jsx
import React from "react";
import { useParams, Link } from "react-router-dom";
import { useElection, useAllElections } from "../hooks/useElection";
import ElectionStatus from "../components/ElectionStatus";

// ── Results for a single election ────────────────────────────────────────────
function SingleResult({ electionId }) {
  const { election, candidates, winner, loading } = useElection(electionId);

  if (loading) return <div className="page"><div className="loading-spinner">Loading results...</div></div>;
  if (!election) return <div className="page"><div className="empty-state"><p>Election not found.</p></div></div>;

  const sorted = [...candidates].sort((a, b) => b.voteCount - a.voteCount);

  return (
    <div className="page results-page">
      <Link to="/results" className="back-link">← All Results</Link>

      <div className="results-header">
        <h1 className="page-title">{election.name}</h1>
        <ElectionStatus election={election} />
      </div>

      <div className="results-meta">
        <span>📊 Total Votes: <strong>{election.totalVotes}</strong></span>
        <span>👥 Candidates: <strong>{election.candidateCount}</strong></span>
      </div>

      {/* Winner banner */}
      {winner && election.isEnded && (
        <div className="winner-banner large">
          <div className="winner-trophy">🏆</div>
          <div className="winner-details">
            <div className="winner-label">Election Winner</div>
            <div className="winner-name">{winner.name}</div>
            <div className="winner-votes">{winner.votes} votes</div>
          </div>
        </div>
      )}

      {/* Leading candidate (active) */}
      {winner && election.isActive && (
        <div className="leading-banner">
          📈 Currently leading: <strong>{winner.name}</strong> with {winner.votes} votes
        </div>
      )}

      {/* Results bars */}
      <div className="results-list">
        {sorted.map((c, i) => {
          const pct = election.totalVotes > 0
            ? Math.round((c.voteCount / election.totalVotes) * 100)
            : 0;
          const isWinner = winner && c.id === winner.id && election.isEnded;

          return (
            <div key={c.id} className={`result-row ${isWinner ? "is-winner" : ""}`}>
              <div className="result-rank">#{i + 1}</div>
              <div className="result-name">
                {c.name}
                {isWinner && <span className="winner-star">🏆</span>}
              </div>
              <div className="result-bar-wrap">
                <div className="result-bar" style={{ width: `${pct}%` }} />
              </div>
              <div className="result-stats">
                <span className="result-votes">{c.voteCount}</span>
                <span className="result-pct">{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>

      {candidates.length === 0 && (
        <div className="empty-state"><p>No candidates yet.</p></div>
      )}
    </div>
  );
}

// ── All elections results overview ────────────────────────────────────────────
function AllResults() {
  const { elections, loading } = useAllElections();

  return (
    <div className="page results-page">
      <h1 className="page-title">📊 Election Results</h1>
      <p className="page-subtitle">View live and final results for all elections.</p>

      {loading ? (
        <div className="loading-spinner">Loading...</div>
      ) : elections.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📊</span>
          <p>No elections have been created yet.</p>
        </div>
      ) : (
        <div className="election-grid">
          {elections.map((e) => (
            <Link key={e.id} to={`/results/${e.id}`} className="election-card clickable">
              <div className="election-card-header">
                <h3>{e.name}</h3>
                <ElectionStatus election={e} />
              </div>
              <div className="election-meta">
                <span>🗳️ {e.totalVotes} votes</span>
                <span>🧑‍💼 {e.candidateCount} candidates</span>
              </div>
              <div className="election-card-actions">
                <span className="btn btn-sm btn-secondary">View Results →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Results() {
  const { id } = useParams();
  return id ? <SingleResult electionId={Number(id)} /> : <AllResults />;
}
