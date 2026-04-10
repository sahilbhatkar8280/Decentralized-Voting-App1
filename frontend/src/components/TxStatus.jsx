// src/components/TxStatus.jsx
import React from "react";

const STATUS_CONFIG = {
  pending: { icon: "⏳", label: "Transaction Pending", className: "tx-pending" },
  success: { icon: "✅", label: "Transaction Successful", className: "tx-success" },
  failed:  { icon: "❌", label: "Transaction Failed",    className: "tx-failed"  },
};

export default function TxStatus({ status }) {
  if (!status) return null;
  const config = STATUS_CONFIG[status];
  return (
    <div className={`tx-status ${config.className}`}>
      <span>{config.icon}</span>
      <span>{config.label}</span>
    </div>
  );
}
