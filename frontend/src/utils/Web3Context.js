// src/utils/Web3Context.js
// Global context that provides wallet connection, contract instance, and admin status
// to the entire React app.

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "./contract";
import toast from "react-hot-toast";

const Web3Context = createContext(null);

export function Web3Provider({ children }) {
  const [provider, setProvider]       = useState(null);
  const [signer, setSigner]           = useState(null);
  const [contract, setContract]       = useState(null);
  const [account, setAccount]         = useState(null);
  const [isAdmin, setIsAdmin]         = useState(false);
  const [chainId, setChainId]         = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  // ── Connect MetaMask ──────────────────────────────────────────────────────
  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      toast.error("MetaMask not detected! Please install MetaMask.");
      return;
    }

    try {
      setIsConnecting(true);

      // Request permissions to force the account selection popup
      await window.ethereum.request({
        method: "wallet_requestPermissions",
        params: [{ eth_accounts: {} }],
      });
      
      // Request accounts after permission is granted
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const userAccount = accounts[0];

      // Set up ethers provider and signer
      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      const web3Signer   = await web3Provider.getSigner();
      const network      = await web3Provider.getNetwork();

      // Create contract instance (read/write via signer)
      const votingContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, web3Signer);

      // Check if connected wallet is admin
      const adminAddress = await votingContract.admin();
      const userIsAdmin  = adminAddress.toLowerCase() === userAccount.toLowerCase();

      setProvider(web3Provider);
      setSigner(web3Signer);
      setContract(votingContract);
      setAccount(userAccount);
      setChainId(network.chainId.toString());
      setIsAdmin(userIsAdmin);
      setIsConnected(true);

      toast.success(`Connected: ${userAccount.slice(0, 6)}...${userAccount.slice(-4)}`);
    } catch (err) {
      console.error("Wallet connection failed:", err);
      toast.error(err.message || "Failed to connect wallet");
    } finally {
      setIsConnecting(false);
    }
  }, []);

  // ── Disconnect ────────────────────────────────────────────────────────────
  const disconnectWallet = useCallback(() => {
    setProvider(null);
    setSigner(null);
    setContract(null);
    setAccount(null);
    setIsAdmin(false);
    setChainId(null);
    setIsConnected(false);
    toast("Wallet disconnected", { icon: "👋" });
  }, []);

  // ── Listen for account / chain changes ───────────────────────────────────
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountChange = (accounts) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else {
        toast("Account changed – reconnecting...");
        connectWallet();
      }
    };

    const handleChainChange = () => {
      toast("Network changed – refreshing...");
      window.location.reload();
    };

    window.ethereum.on("accountsChanged", handleAccountChange);
    window.ethereum.on("chainChanged", handleChainChange);

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountChange);
      window.ethereum.removeListener("chainChanged", handleChainChange);
    };
  }, [connectWallet, disconnectWallet]);

  // ── Auto-reconnect if already authorised ─────────────────────────────────
  useEffect(() => {
    const tryAutoConnect = async () => {
      if (!window.ethereum) return;
      const accounts = await window.ethereum.request({ method: "eth_accounts" });
      if (accounts.length > 0) connectWallet();
    };
    tryAutoConnect();
  }, []); // eslint-disable-line

  return (
    <Web3Context.Provider value={{
      provider, signer, contract,
      account, isAdmin, chainId,
      isConnected, isConnecting,
      connectWallet, disconnectWallet,
    }}>
      {children}
    </Web3Context.Provider>
  );
}

// Custom hook for easy consumption
export function useWeb3() {
  const context = useContext(Web3Context);
  if (!context) throw new Error("useWeb3 must be used inside <Web3Provider>");
  return context;
}
