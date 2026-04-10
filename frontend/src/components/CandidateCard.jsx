// src/components/CandidateCard.jsx
import React from "react";

export default function CandidateCard({ candidate, totalVotes, onVote, hasVoted, isActive, txStatus }) {
  const percentage = totalVotes > 0
    ? Math.round((candidate.voteCount / totalVotes) * 100)
    : 0;

  const isPending = txStatus === "pending";

  return (
    <div className={`candidate-card ${hasVoted ? "voted-state" : ""}`}>
      <div className="candidate-avatar">
        {candidate.name.charAt(0).toUpperCase()}
      </div>

      <div className="candidate-info">
        <h3 className="candidate-name">{candidate.name}</h3>
        <span className="candidate-id">Candidate #{candidate.id}</span>
      </div>

      <div className="vote-stats">
        <div className="vote-bar-wrapper">
          <div className="vote-bar" style={{ width: `${percentage}%` }} />
        </div>
        <div className="vote-numbers">
          <span className="vote-count">{candidate.voteCount} votes</span>
          <span className="vote-percent">{percentage}%</span>
        </div>
      </div>

      {isActive && (
        <button
          className={`btn-vote ${hasVoted ? "btn-voted" : ""}`}
          onClick={() => !hasVoted && !isPending && onVote(candidate.id)}
          disabled={hasVoted || isPending}
        >
          {hasVoted
            ? "✓ Voted"
            : isPending
            ? "⏳ Processing..."
            : "Cast Vote"}
        </button>
      )}
    </div>
  );
}
