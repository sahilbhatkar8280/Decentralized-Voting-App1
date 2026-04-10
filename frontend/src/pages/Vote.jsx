// src/pages/Vote.jsx
import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useWeb3 } from "../utils/Web3Context";
import { useElection, useAllElections } from "../hooks/useElection";
import CandidateCard from "../components/CandidateCard";
import ElectionStatus from "../components/ElectionStatus";
import TxStatus from "../components/TxStatus";

// ── Election selector (when no ID in URL) ─────────────────────────────────────
function ElectionSelector() {
  const { elections, loading } = useAllElections();
  const activeElections = elections.filter((e) => e.isActive);

  return (
    <div className="page vote-page">
      <h1 className="page-title">🗳️ Vote</h1>
      <p className="page-subtitle">Select an active election to cast your vote.</p>

      {loading ? (
        <div className="loading-spinner">Loading...</div>
      ) : activeElections.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">🔒</span>
          <p>No active elections right now. Check back later.</p>
          <Link to="/" className="btn btn-secondary mt-2">Back to Home</Link>
        </div>
      ) : (
        <div className="election-grid">
          {activeElections.map((e) => (
            <Link key={e.id} to={`/vote/${e.id}`} className="election-card clickable">
              <div className="election-card-header">
                <h3>{e.name}</h3>
                <ElectionStatus election={e} />
              </div>
              <div className="election-meta">
                <span>🧑‍💼 {e.candidateCount} candidates</span>
                <span>🗳️ {e.totalVotes} votes cast</span>
              </div>
              <div className="election-card-actions">
                <span className="btn btn-sm btn-primary">Vote →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Voting interface for a specific election ──────────────────────────────────
function VoteInterface({ electionId }) {
  const { account, isConnected, connectWallet } = useWeb3();
  const { election, candidates, voted, winner, loading, txStatus, castVote } = useElection(electionId);
  const [confirming, setConfirming] = useState(null); // candidateId being confirmed

  const handleVoteClick = (candidateId) => {
    setConfirming(candidateId);
  };

  const confirmVote = async () => {
    if (!confirming) return;
    setConfirming(null);
    await castVote(confirming);
  };

  if (!isConnected) {
    return (
      <div className="page vote-page">
        <div className="connect-prompt">
          <span className="empty-icon">🦊</span>
          <h2>Connect Your Wallet</h2>
          <p>You need MetaMask to vote in this election.</p>
          <button className="btn btn-primary" onClick={connectWallet}>Connect MetaMask</button>
        </div>
      </div>
    );
  }

  if (loading) return <div className="page"><div className="loading-spinner">Loading election...</div></div>;
  if (!election) return <div className="page"><div className="empty-state"><p>Election not found.</p></div></div>;

  return (
    <div className="page vote-page">
      {/* Election header */}
      <div className="vote-header">
        <Link to="/vote" className="back-link">← All Elections</Link>
        <div className="vote-title-row">
          <h1 className="page-title">{election.name}</h1>
          <ElectionStatus election={election} />
        </div>
        <div className="vote-meta-row">
          <span>👤 {election.candidateCount} candidates</span>
          <span>🗳️ {election.totalVotes} total votes</span>
          {voted && <span className="voted-badge">✅ You have voted</span>}
        </div>
      </div>

      {/* Not active */}
      {!election.isActive && !election.isEnded && (
        <div className="info-banner">⏳ This election has not started yet.</div>
      )}

      {/* Ended */}
      {election.isEnded && winner && (
        <div className="winner-banner">
          🏆 Winner: <strong>{winner.name}</strong> with {winner.votes} votes!
        </div>
      )}

      {/* Tx status */}
      <TxStatus status={txStatus} />

      {/* Confirmation modal */}
      {confirming && (
        <div className="modal-overlay" onClick={() => setConfirming(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Confirm Your Vote</h2>
            <p>
              You are about to vote for{" "}
              <strong>{candidates.find((c) => c.id === confirming)?.name}</strong>.
            </p>
            <p className="modal-warning">⚠️ This action cannot be undone on the blockchain.</p>
            <div className="modal-actions">
              <button className="btn btn-primary" onClick={confirmVote}>
                Confirm Vote
              </button>
              <button className="btn btn-secondary" onClick={() => setConfirming(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Candidates */}
      <div className="candidates-grid">
        {candidates.map((c) => (
          <CandidateCard
            key={c.id}
            candidate={c}
            totalVotes={election.totalVotes}
            onVote={handleVoteClick}
            hasVoted={voted}
            isActive={election.isActive}
            txStatus={txStatus}
          />
        ))}
      </div>

      {candidates.length === 0 && (
        <div className="empty-state">
          <p>No candidates have been added yet.</p>
        </div>
      )}
    </div>
  );
}

// ── Route switch ─────────────────────────────────────────────────────────────
export default function Vote() {
  const { id } = useParams();
  return id ? <VoteInterface electionId={Number(id)} /> : <ElectionSelector />;
}
