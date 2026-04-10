# 🗳️ VoteChain — Decentralized Voting System

A fully on-chain, tamper-proof voting system built with **Solidity**, **React.js**, and **Ethers.js**. Deploy elections, add candidates, and cast votes — all secured by the Ethereum blockchain.

---

## 📁 Project Structure

```
decentralized-voting/
├── contracts/
│   └── VotingSystem.sol          # Solidity smart contract
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx        # Navigation + wallet connect
│   │   │   ├── CandidateCard.jsx # Voting card with live bar
│   │   │   ├── ElectionStatus.jsx# Status badge (Active/Ended/Pending)
│   │   │   └── TxStatus.jsx      # Transaction state indicator
│   │   ├── hooks/
│   │   │   └── useElection.js    # All contract interaction hooks
│   │   ├── pages/
│   │   │   ├── Home.jsx          # Dashboard + election list
│   │   │   ├── Vote.jsx          # Voting interface
│   │   │   ├── Results.jsx       # Live + final results
│   │   │   └── Admin.jsx         # Admin panel (owner only)
│   │   ├── utils/
│   │   │   ├── contract.js       # ABI + contract address config
│   │   │   └── Web3Context.js    # Global wallet/contract state
│   │   ├── App.js                # Router + layout
│   │   └── App.css               # Full design system
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## ⚙️ Tech Stack

| Layer        | Technology              |
|--------------|-------------------------|
| Smart Contract | Solidity ^0.8.19      |
| Blockchain   | Ethereum (Sepolia Testnet) |
| IDE          | Remix IDE               |
| Wallet       | MetaMask                |
| Frontend     | React 18                |
| Web3 Library | Ethers.js v6            |
| Styling      | Pure CSS (no framework) |
| Notifications| react-hot-toast         |

---

## 🚀 Part 1: Deploy Smart Contract (Remix IDE)

### Step 1 — Open Remix IDE
Go to [https://remix.ethereum.org](https://remix.ethereum.org)

### Step 2 — Create the contract file
1. In the **File Explorer** (left panel), click the **+** icon to create a new file
2. Name it `VotingSystem.sol`
3. Paste the entire contents of `contracts/VotingSystem.sol` into the editor

### Step 3 — Compile the contract
1. Click the **Solidity Compiler** icon (second icon in left sidebar — looks like `<S>`)
2. Set compiler version to **0.8.19** (or check "Auto compile")
3. Click **Compile VotingSystem.sol**
4. You should see a green checkmark ✅

### Step 4 — Connect MetaMask to Sepolia Testnet
1. Open MetaMask browser extension
2. Click the network dropdown at the top
3. Select **Sepolia test network** (enable testnets in Settings > Advanced if not visible)
4. Get free test ETH from: [https://sepoliafaucet.com](https://sepoliafaucet.com)

### Step 5 — Deploy the contract
1. Click the **Deploy & Run Transactions** icon (fourth icon — looks like Ethereum logo)
2. In the **ENVIRONMENT** dropdown, select **Injected Provider - MetaMask**
3. MetaMask will prompt you to connect — approve it
4. Make sure your account shows in the **ACCOUNT** field
5. In **CONTRACT**, select `VotingSystem`
6. Click the orange **Deploy** button
7. MetaMask will pop up — click **Confirm**
8. Wait for the transaction to be mined (~15-30 seconds)

### Step 6 — Copy the contract address
1. After deployment, expand the **Deployed Contracts** section at the bottom left
2. You'll see `VOTINGSYSTEM AT 0x...`
3. **Copy this address** — you'll need it for the frontend

### Step 7 — Get the ABI (optional — already included)
1. Go back to the **Solidity Compiler** tab
2. Click **Compilation Details** button
3. Scroll to **ABI** section
4. Click the copy icon to copy it
> Note: The ABI is already pre-configured as a human-readable ABI in `src/utils/contract.js`. You only need this if you want the full JSON ABI.

---

## 💻 Part 2: Set Up the Frontend

### Step 1 — Install dependencies
```bash
cd frontend
npm install
```

### Step 2 — Configure the contract address
Create a `.env` file in the `frontend/` folder:
```bash
cp .env.example .env
```

Open `.env` and replace the placeholder with your deployed contract address:
```env
REACT_APP_CONTRACT_ADDRESS=0xYourActualContractAddressHere
```

### Step 3 — Start the development server
```bash
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000)

---

## 🦊 Part 3: Connect MetaMask to the DApp

1. Open the app in your browser
2. Click **"Connect MetaMask"** in the top-right navbar
3. MetaMask will ask you to select an account — choose your account
4. Make sure MetaMask is on **Sepolia** network (same network you deployed to)
5. Your wallet address will appear in the navbar

> **Admin Detection**: If you connect with the same wallet that deployed the contract, you'll automatically get the "Admin" badge and access to the Admin Panel.

---

## 🗳️ Part 4: Using the Application

### As Admin (Contract Deployer)

**Step 1 — Create an Election**
1. Go to **Admin Panel** (⚡ in navbar, visible only to admin)
2. Click the **Elections** tab
3. Enter an election name (e.g., "Class President 2025")
4. Click **Create Election** → confirm in MetaMask

**Step 2 — Add Candidates**
1. Click the **Candidates** tab
2. Select your election from the dropdown
3. Enter candidate names one by one (minimum 2 required to start)
4. Click **Add Candidate** for each → confirm each transaction

**Step 3 — Start the Election**
1. Click the **Manage** tab
2. Find your election (must have ≥ 2 candidates)
3. Click **▶ Start** → confirm in MetaMask
4. The election is now live and voters can participate

**Step 4 — End the Election**
1. In the **Manage** tab, click **■ End** on the active election
2. Confirm in MetaMask
3. The winner is automatically declared on-chain

---

### As a Voter

1. Connect your MetaMask wallet
2. Go to the **Vote** page
3. Select an active election
4. Click **Cast Vote** on your chosen candidate
5. A confirmation modal appears — review your choice
6. Click **Confirm Vote** → sign the transaction in MetaMask
7. Your vote is now permanently recorded on the blockchain
8. The vote button becomes disabled (one wallet = one vote enforced on-chain)

---

### Viewing Results

1. Go to the **Results** page
2. Click on any election to see:
   - Live vote counts with percentage bars
   - Current leader (active elections)
   - Final winner (ended elections)

---

## 🔒 Security Features

| Feature | Implementation |
|--------|---------------|
| One vote per wallet | `mapping(electionId => mapping(address => bool))` checked via `require()` |
| Admin-only functions | `onlyAdmin` modifier on `createElection`, `addCandidate`, `startElection`, `endElection` |
| No re-starting ended elections | `isEnded` flag checked in all state transitions |
| Minimum candidates | `require(candidateCount >= 2)` before starting |
| Input validation | `require(bytes(name).length > 0)` for all string inputs |
| Candidate lock | Candidates cannot be added after election starts |
| Immutable votes | Votes stored on-chain, cannot be modified or deleted |

---

## 📜 Smart Contract Functions

### Admin Functions
```solidity
createElection(string memory _name) returns (uint256 electionId)
addCandidate(uint256 _electionId, string memory _name)
startElection(uint256 _electionId)
endElection(uint256 _electionId)
```

### Voter Functions
```solidity
vote(uint256 _electionId, uint256 _candidateId)
```

### View Functions
```solidity
getCandidates(uint256 _electionId) returns (ids[], names[], votes[])
getWinner(uint256 _electionId) returns (winnerId, winnerName, winnerVotes)
checkHasVoted(uint256 _electionId, address _voter) returns (bool)
getElection(uint256 _electionId) returns (Election struct)
getAllElections() returns (ids[], names[], activeFlags[])
```

### Events
```solidity
ElectionCreated(uint256 electionId, string name, uint256 timestamp)
CandidateAdded(uint256 electionId, uint256 candidateId, string name)
VoteCast(uint256 electionId, uint256 candidateId, address voter, uint256 timestamp)
ElectionStarted(uint256 electionId, uint256 timestamp)
ElectionEnded(uint256 electionId, uint256 winnerId, string winnerName, uint256 voteCount)
```

---

## 🐛 Troubleshooting

**"MetaMask not detected"**
→ Install MetaMask from [metamask.io](https://metamask.io)

**"Only admin can perform this action"**
→ Switch MetaMask to the wallet that deployed the contract

**"You have already voted"**
→ Each wallet address can only vote once per election (enforced on-chain)

**"Need at least 2 candidates to start"**
→ Add at least 2 candidates via Admin Panel before starting

**Contract functions return errors**
→ Make sure `REACT_APP_CONTRACT_ADDRESS` in `.env` matches your deployed contract exactly

**Wrong network error**
→ Make sure MetaMask is connected to the same network (Sepolia) where you deployed

**Transaction stuck as "pending"**
→ In MetaMask, go to Settings > Advanced > Reset Account to clear stuck transactions

---

## 🌐 Deploying Frontend to Production

### Vercel (Recommended)
```bash
npm install -g vercel
cd frontend
vercel --prod
```
Add `REACT_APP_CONTRACT_ADDRESS` as an environment variable in Vercel dashboard.

### Netlify
```bash
npm run build
# Drag the build/ folder to netlify.com/drop
```

### GitHub Pages
```bash
npm install --save-dev gh-pages
# Add to package.json: "homepage": "https://yourusername.github.io/repo-name"
npm run build
npm run deploy
```

---

## 📦 Dependencies

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.22.0",
  "ethers": "^6.10.0",
  "react-hot-toast": "^2.4.1",
  "lucide-react": "^0.330.0"
}
```

---

## 📄 License

MIT — free to use, modify, and distribute.

---

*Built with ❤️ on Ethereum. Every vote is a transaction. Every transaction is forever.*
