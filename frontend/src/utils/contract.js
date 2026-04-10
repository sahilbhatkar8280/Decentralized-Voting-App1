// src/utils/contract.js
// ─────────────────────────────────────────────────────────────────────────────
//  CONTRACT CONFIGURATION
//  After deploying your contract on Remix IDE, update these two values:
//    CONTRACT_ADDRESS  → The deployed contract address from Remix
//    CONTRACT_ABI      → Copy the ABI from Remix's "Compilation Details"
// ─────────────────────────────────────────────────────────────────────────────

export const CONTRACT_ADDRESS = process.env.REACT_APP_CONTRACT_ADDRESS || "0xYourContractAddressHere";

export const CONTRACT_ABI = [
  // Events
  "event ElectionCreated(uint256 indexed electionId, string name, uint256 timestamp)",
  "event CandidateAdded(uint256 indexed electionId, uint256 candidateId, string name)",
  "event VoteCast(uint256 indexed electionId, uint256 indexed candidateId, address indexed voter, uint256 timestamp)",
  "event ElectionStarted(uint256 indexed electionId, uint256 timestamp)",
  "event ElectionEnded(uint256 indexed electionId, uint256 winnerId, string winnerName, uint256 voteCount)",

  // View functions
  "function admin() view returns (address)",
  "function electionCount() view returns (uint256)",
  "function getAllElections() view returns (uint256[] ids, string[] names, bool[] activeFlags)",
  "function getElection(uint256 _electionId) view returns (tuple(uint256 id, string name, bool isActive, bool isEnded, uint256 startTime, uint256 endTime, uint256 candidateCount, uint256 totalVotes))",
  "function getCandidates(uint256 _electionId) view returns (uint256[] ids, string[] names, uint256[] votes)",
  "function getWinner(uint256 _electionId) view returns (uint256 winnerId, string winnerName, uint256 winnerVotes)",
  "function checkHasVoted(uint256 _electionId, address _voter) view returns (bool)",

  // Admin write functions
  "function createElection(string memory _name) returns (uint256)",
  "function addCandidate(uint256 _electionId, string memory _name)",
  "function startElection(uint256 _electionId)",
  "function endElection(uint256 _electionId)",

  // Voter write functions
  "function vote(uint256 _electionId, uint256 _candidateId)"
];
