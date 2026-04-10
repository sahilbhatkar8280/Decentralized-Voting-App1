// src/pages/Admin.jsx
import React, { useState } from "react";
import { useWeb3 } from "../utils/Web3Context";
import { useAllElections, useAdminActions } from "../hooks/useElection";
import ElectionStatus from "../components/ElectionStatus";
import TxStatus from "../components/TxStatus";

export default function Admin() {
  const { isConnected, isAdmin, account, connectWallet } = useWeb3();
  const { elections, loading, refetch } = useAllElections();
  const { createElection, addCandidate, startElection, endElection, txStatus } = useAdminActions();

  const [newElectionName, setNewElectionName]   = useState("");
  const [selectedElectionId, setSelectedElectionId] = useState("");
  const [newCandidateName, setNewCandidateName] = useState("");
  const [activeTab, setActiveTab]               = useState("elections");

  // ── Guard: not connected ─────────────────────────────────────────────────
  if (!isConnected) {
    return (
      <div className="page admin-page">
        <div className="connect-prompt">
          <span className="empty-icon">🦊</span>
          <h2>Admin Access Required</h2>
          <p>Connect your admin wallet (contract deployer) to access this panel.</p>
          <button className="btn btn-primary" onClick={connectWallet}>Connect MetaMask</button>
        </div>
      </div>
    );
  }

  // ── Guard: not admin ──────────────────────────────────────────────────────
  if (!isAdmin) {
    return (
      <div className="page admin-page">
        <div className="empty-state">
          <span className="empty-icon">🔒</span>
          <h2>Access Denied</h2>
          <p>Only the contract deployer (admin) can access this panel.</p>
          <p className="muted">Connected: {account?.slice(0, 10)}...</p>
        </div>
      </div>
    );
  }

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleCreateElection = async (e) => {
    e.preventDefault();
    if (!newElectionName.trim()) return;
    const ok = await createElection(newElectionName.trim());
    if (ok) { setNewElectionName(""); refetch(); }
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    if (!selectedElectionId || !newCandidateName.trim()) return;
    const ok = await addCandidate(Number(selectedElectionId), newCandidateName.trim());
    if (ok) { setNewCandidateName(""); refetch(); }
  };

  const handleStart = async (id) => {
    const ok = await startElection(id);
    if (ok) refetch();
  };

  const handleEnd = async (id) => {
    const ok = await endElection(id);
    if (ok) refetch();
  };

  const pendingElections = elections.filter((e) => !e.isActive && !e.isEnded);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="page admin-page">
      <div className="admin-header">
        <h1 className="page-title">⚡ Admin Panel</h1>
        <span className="admin-badge large">Election Commission</span>
      </div>

      <TxStatus status={txStatus} />

      {/* Tabs */}
      <div className="admin-tabs">
        {["elections", "candidates", "manage"].map((tab) => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? "active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {{ elections: "🗳️ Elections", candidates: "🧑‍💼 Candidates", manage: "⚙️ Manage" }[tab]}
          </button>
        ))}
      </div>

      {/* ── Tab: Create election ── */}
      {activeTab === "elections" && (
        <div className="admin-section">
          <h2>Create New Election</h2>
          <form className="admin-form" onSubmit={handleCreateElection}>
            <div className="form-group">
              <label>Election Name</label>
              <input
                type="text"
                value={newElectionName}
                onChange={(e) => setNewElectionName(e.target.value)}
                placeholder="e.g. Student Council 2025"
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={txStatus === "pending"}>
              {txStatus === "pending" ? "⏳ Creating..." : "+ Create Election"}
            </button>
          </form>

          <h2 className="mt-4">All Elections</h2>
          {loading ? <div className="loading-spinner">Loading...</div> : (
            <div className="admin-election-list">
              {elections.length === 0 ? (
                <div className="empty-state"><p>No elections yet.</p></div>
              ) : elections.map((e) => (
                <div key={e.id} className="admin-election-row">
                  <div>
                    <strong>{e.name}</strong>
                    <span className="muted ml-2">#{e.id}</span>
                  </div>
                  <div className="row-meta">
                    <ElectionStatus election={e} />
                    <span>🧑‍💼 {e.candidateCount}</span>
                    <span>🗳️ {e.totalVotes}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Tab: Add candidates ── */}
      {activeTab === "candidates" && (
        <div className="admin-section">
          <h2>Add Candidate</h2>
          <form className="admin-form" onSubmit={handleAddCandidate}>
            <div className="form-group">
              <label>Select Election (pending only)</label>
              <select
                value={selectedElectionId}
                onChange={(e) => setSelectedElectionId(e.target.value)}
                required
              >
                <option value="">-- Choose an election --</option>
                {pendingElections.map((e) => (
                  <option key={e.id} value={e.id}>{e.name} (#{e.id})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Candidate Name</label>
              <input
                type="text"
                value={newCandidateName}
                onChange={(e) => setNewCandidateName(e.target.value)}
                placeholder="e.g. Alice Johnson"
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={txStatus === "pending"}>
              {txStatus === "pending" ? "⏳ Adding..." : "+ Add Candidate"}
            </button>
          </form>
          {pendingElections.length === 0 && (
            <p className="muted">No pending elections. Create one first.</p>
          )}
        </div>
      )}

      {/* ── Tab: Manage elections ── */}
      {activeTab === "manage" && (
        <div className="admin-section">
          <h2>Manage Elections</h2>
          {loading ? <div className="loading-spinner">Loading...</div> : (
            elections.length === 0 ? (
              <div className="empty-state"><p>No elections to manage.</p></div>
            ) : (
              <div className="manage-list">
                {elections.map((e) => (
                  <div key={e.id} className="manage-row">
                    <div className="manage-info">
                      <strong>{e.name}</strong>
                      <div className="manage-meta">
                        <ElectionStatus election={e} />
                        <span>Candidates: {e.candidateCount}</span>
                        <span>Votes: {e.totalVotes}</span>
                      </div>
                    </div>
                    <div className="manage-actions">
                      {!e.isActive && !e.isEnded && e.candidateCount >= 2 && (
                        <button
                          className="btn btn-sm btn-success"
                          onClick={() => handleStart(e.id)}
                          disabled={txStatus === "pending"}
                        >
                          ▶ Start
                        </button>
                      )}
                      {!e.isActive && !e.isEnded && e.candidateCount < 2 && (
                        <span className="muted small">Add ≥2 candidates first</span>
                      )}
                      {e.isActive && (
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleEnd(e.id)}
                          disabled={txStatus === "pending"}
                        >
                          ■ End
                        </button>
                      )}
                      {e.isEnded && <span className="muted small">Completed</span>}
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
