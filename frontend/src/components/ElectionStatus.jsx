// src/components/ElectionStatus.jsx
import React from "react";

export default function ElectionStatus({ election }) {
  if (!election) return null;

  let label, className;
  if (election.isEnded) {
    label = "Ended";
    className = "status-ended";
  } else if (election.isActive) {
    label = "🟢 Live";
    className = "status-active";
  } else {
    label = "Pending";
    className = "status-pending";
  }

  return <span className={`election-status ${className}`}>{label}</span>;
}
