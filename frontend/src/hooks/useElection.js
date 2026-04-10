// src/hooks/useElection.js
// Custom hook to fetch and interact with election data from the smart contract

import { useState, useEffect, useCallback } from "react";
import { useWeb3 } from "../utils/Web3Context";
import toast from "react-hot-toast";

// ── Fetch all elections ───────────────────────────────────────────────────────
export function useAllElections() {
  const { contract } = useWeb3();
  const [elections, setElections] = useState([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);

  const fetchElections = useCallback(async () => {
    if (!contract) return;
    try {
      setLoading(true);
      setError(null);
      const [ids, names, activeFlags] = await contract.getAllElections();
      const count = await contract.electionCount();

      // Fetch full details for each election
      const detailed = await Promise.all(
        ids.map(async (id, i) => {
          const e = await contract.getElection(id);
          return {
            id:             Number(e.id),
            name:           e.name,
            isActive:       e.isActive,
            isEnded:        e.isEnded,
            startTime:      Number(e.startTime),
            endTime:        Number(e.endTime),
            candidateCount: Number(e.candidateCount),
            totalVotes:     Number(e.totalVotes),
          };
        })
      );
      setElections(detailed);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [contract]);

  useEffect(() => { fetchElections(); }, [fetchElections]);

  return { elections, loading, error, refetch: fetchElections };
}

// ── Fetch single election + candidates ───────────────────────────────────────
export function useElection(electionId) {
  const { contract, account } = useWeb3();
  const [election, setElection]       = useState(null);
  const [candidates, setCandidates]   = useState([]);
  const [voted, setVoted]             = useState(false);
  const [winner, setWinner]           = useState(null);
  const [loading, setLoading]         = useState(false);
  const [txStatus, setTxStatus]       = useState(null); // null | 'pending' | 'success' | 'failed'

  const fetchData = useCallback(async () => {
    if (!contract || !electionId) return;
    try {
      setLoading(true);
      const e = await contract.getElection(electionId);
      const electionData = {
        id:             Number(e.id),
        name:           e.name,
        isActive:       e.isActive,
        isEnded:        e.isEnded,
        startTime:      Number(e.startTime),
        endTime:        Number(e.endTime),
        candidateCount: Number(e.candidateCount),
        totalVotes:     Number(e.totalVotes),
      };
      setElection(electionData);

      // Fetch candidates
      if (electionData.candidateCount > 0) {
        const [ids, names, votes] = await contract.getCandidates(electionId);
        const formatted = ids.map((id, i) => ({
          id:        Number(id),
          name:      names[i],
          voteCount: Number(votes[i]),
        }));
        setCandidates(formatted);
      }

      // Check if current user has voted
      if (account) {
        const userVoted = await contract.checkHasVoted(electionId, account);
        setVoted(userVoted);
      }

      // Fetch winner if votes exist
      if (electionData.totalVotes > 0) {
        try {
          const [wId, wName, wVotes] = await contract.getWinner(electionId);
          setWinner({ id: Number(wId), name: wName, votes: Number(wVotes) });
        } catch (_) { /* no votes yet */ }
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load election data");
    } finally {
      setLoading(false);
    }
  }, [contract, electionId, account]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // ── Cast vote ───────────────────────────────────────────────────────────
  const castVote = useCallback(async (candidateId) => {
    if (!contract) return;
    try {
      setTxStatus("pending");
      toast.loading("Sending transaction...", { id: "vote-tx" });

      const tx = await contract.vote(electionId, candidateId);
      await tx.wait();

      setTxStatus("success");
      toast.success("Vote cast successfully! 🗳️", { id: "vote-tx" });
      await fetchData(); // Refresh
    } catch (err) {
      console.error(err);
      setTxStatus("failed");
      const msg = err?.reason || err?.message || "Transaction failed";
      toast.error(msg, { id: "vote-tx" });
    }
  }, [contract, electionId, fetchData]);

  return { election, candidates, voted, winner, loading, txStatus, refetch: fetchData, castVote };
}

// ── Admin actions ─────────────────────────────────────────────────────────────
export function useAdminActions() {
  const { contract } = useWeb3();
  const [txStatus, setTxStatus] = useState(null);

  const withTx = useCallback(async (label, fn) => {
    try {
      setTxStatus("pending");
      toast.loading(`${label}...`, { id: "admin-tx" });
      const tx = await fn();
      await tx.wait();
      setTxStatus("success");
      toast.success(`${label} — success! ✅`, { id: "admin-tx" });
      return true;
    } catch (err) {
      console.error(err);
      setTxStatus("failed");
      const msg = err?.reason || err?.message || "Transaction failed";
      toast.error(msg, { id: "admin-tx" });
      return false;
    }
  }, []);

  const createElection = (name) =>
    withTx("Creating election", () => contract.createElection(name));

  const addCandidate = (electionId, name) =>
    withTx("Adding candidate", () => contract.addCandidate(electionId, name));

  const startElection = (electionId) =>
    withTx("Starting election", () => contract.startElection(electionId));

  const endElection = (electionId) =>
    withTx("Ending election", () => contract.endElection(electionId));

  return { createElection, addCandidate, startElection, endElection, txStatus };
}
