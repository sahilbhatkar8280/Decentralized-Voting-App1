// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title VotingSystem
 * @author Election Commission DApp
 * @notice A decentralized voting system with admin controls, candidate management,
 *         and secure one-wallet-one-vote enforcement.
 */
contract VotingSystem {

    // ─────────────────────────────────────────────
    //  STRUCTS
    // ─────────────────────────────────────────────

    /// @notice Represents a single candidate
    struct Candidate {
        uint256 id;          // Unique candidate ID (1-indexed)
        string name;         // Candidate name
        uint256 voteCount;   // Number of votes received
        bool exists;         // Guard flag to check existence
    }

    /// @notice Stores state of each election
    struct Election {
        uint256 id;
        string name;
        bool isActive;       // True if voting is open
        bool isEnded;        // True if election has been closed
        uint256 startTime;
        uint256 endTime;
        uint256 candidateCount;
        uint256 totalVotes;
    }

    // ─────────────────────────────────────────────
    //  STATE VARIABLES
    // ─────────────────────────────────────────────

    address public admin;           // Election Commission (contract deployer)
    uint256 public electionCount;   // Total elections created

    /// @dev electionId => Election
    mapping(uint256 => Election) public elections;

    /// @dev electionId => candidateId => Candidate
    mapping(uint256 => mapping(uint256 => Candidate)) public candidates;

    /// @dev electionId => voterAddress => hasVoted
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    // ─────────────────────────────────────────────
    //  EVENTS
    // ─────────────────────────────────────────────

    event ElectionCreated(uint256 indexed electionId, string name, uint256 timestamp);
    event CandidateAdded(uint256 indexed electionId, uint256 candidateId, string name);
    event VoteCast(uint256 indexed electionId, uint256 indexed candidateId, address indexed voter, uint256 timestamp);
    event ElectionStarted(uint256 indexed electionId, uint256 timestamp);
    event ElectionEnded(uint256 indexed electionId, uint256 winnerId, string winnerName, uint256 voteCount);

    // ─────────────────────────────────────────────
    //  MODIFIERS
    // ─────────────────────────────────────────────

    /// @dev Restricts function to admin only
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    /// @dev Checks that election exists
    modifier electionExists(uint256 _electionId) {
        require(_electionId > 0 && _electionId <= electionCount, "Election does not exist");
        _;
    }

    /// @dev Checks that voting is currently active
    modifier votingActive(uint256 _electionId) {
        require(elections[_electionId].isActive, "Voting is not active");
        require(!elections[_electionId].isEnded, "Election has ended");
        _;
    }

    // ─────────────────────────────────────────────
    //  CONSTRUCTOR
    // ─────────────────────────────────────────────

    constructor() {
        admin = msg.sender;
    }

    // ─────────────────────────────────────────────
    //  ADMIN FUNCTIONS
    // ─────────────────────────────────────────────

    /**
     * @notice Creates a new election
     * @param _name Name/title of the election
     * @return electionId The ID assigned to the new election
     */
    function createElection(string memory _name) external onlyAdmin returns (uint256) {
        require(bytes(_name).length > 0, "Election name cannot be empty");

        electionCount++;
        uint256 newId = electionCount;

        elections[newId] = Election({
            id: newId,
            name: _name,
            isActive: false,
            isEnded: false,
            startTime: 0,
            endTime: 0,
            candidateCount: 0,
            totalVotes: 0
        });

        emit ElectionCreated(newId, _name, block.timestamp);
        return newId;
    }

    /**
     * @notice Adds a candidate to an election (only before it starts)
     * @param _electionId Target election ID
     * @param _name Candidate's name
     */
    function addCandidate(uint256 _electionId, string memory _name)
        external
        onlyAdmin
        electionExists(_electionId)
    {
        require(!elections[_electionId].isActive, "Cannot add candidates after election starts");
        require(!elections[_electionId].isEnded, "Election has already ended");
        require(bytes(_name).length > 0, "Candidate name cannot be empty");

        elections[_electionId].candidateCount++;
        uint256 candidateId = elections[_electionId].candidateCount;

        candidates[_electionId][candidateId] = Candidate({
            id: candidateId,
            name: _name,
            voteCount: 0,
            exists: true
        });

        emit CandidateAdded(_electionId, candidateId, _name);
    }

    /**
     * @notice Starts an election, enabling voting
     * @param _electionId Target election ID
     */
    function startElection(uint256 _electionId)
        external
        onlyAdmin
        electionExists(_electionId)
    {
        require(!elections[_electionId].isActive, "Election is already active");
        require(!elections[_electionId].isEnded, "Election has already ended");
        require(elections[_electionId].candidateCount >= 2, "Need at least 2 candidates to start");

        elections[_electionId].isActive = true;
        elections[_electionId].startTime = block.timestamp;

        emit ElectionStarted(_electionId, block.timestamp);
    }

    /**
     * @notice Ends an election and declares the winner
     * @param _electionId Target election ID
     */
    function endElection(uint256 _electionId)
        external
        onlyAdmin
        electionExists(_electionId)
    {
        require(elections[_electionId].isActive, "Election is not active");
        require(!elections[_electionId].isEnded, "Election has already ended");

        elections[_electionId].isActive = false;
        elections[_electionId].isEnded = true;
        elections[_electionId].endTime = block.timestamp;

        // Determine winner
        (uint256 winnerId, string memory winnerName, uint256 winnerVotes) = _computeWinner(_electionId);

        emit ElectionEnded(_electionId, winnerId, winnerName, winnerVotes);
    }

    // ─────────────────────────────────────────────
    //  VOTER FUNCTIONS
    // ─────────────────────────────────────────────

    /**
     * @notice Casts a vote for a candidate
     * @param _electionId The election to vote in
     * @param _candidateId The candidate to vote for
     */
    function vote(uint256 _electionId, uint256 _candidateId)
        external
        electionExists(_electionId)
        votingActive(_electionId)
    {
        require(!hasVoted[_electionId][msg.sender], "You have already voted in this election");
        require(
            _candidateId > 0 && _candidateId <= elections[_electionId].candidateCount,
            "Invalid candidate ID"
        );
        require(candidates[_electionId][_candidateId].exists, "Candidate does not exist");

        // Record vote
        hasVoted[_electionId][msg.sender] = true;
        candidates[_electionId][_candidateId].voteCount++;
        elections[_electionId].totalVotes++;

        emit VoteCast(_electionId, _candidateId, msg.sender, block.timestamp);
    }

    // ─────────────────────────────────────────────
    //  VIEW FUNCTIONS
    // ─────────────────────────────────────────────

    /**
     * @notice Returns all candidates for a given election
     * @param _electionId Target election ID
     * @return ids      Array of candidate IDs
     * @return names    Array of candidate names
     * @return votes    Array of vote counts
     */
    function getCandidates(uint256 _electionId)
        external
        view
        electionExists(_electionId)
        returns (
            uint256[] memory ids,
            string[] memory names,
            uint256[] memory votes
        )
    {
        uint256 count = elections[_electionId].candidateCount;
        ids   = new uint256[](count);
        names = new string[](count);
        votes = new uint256[](count);

        for (uint256 i = 1; i <= count; i++) {
            ids[i - 1]   = candidates[_electionId][i].id;
            names[i - 1] = candidates[_electionId][i].name;
            votes[i - 1] = candidates[_electionId][i].voteCount;
        }
    }

    /**
     * @notice Returns the winner of a completed or ongoing election
     * @param _electionId Target election ID
     * @return winnerId    ID of the winning candidate
     * @return winnerName  Name of the winning candidate
     * @return winnerVotes Vote count of the winner
     */
    function getWinner(uint256 _electionId)
        external
        view
        electionExists(_electionId)
        returns (
            uint256 winnerId,
            string memory winnerName,
            uint256 winnerVotes
        )
    {
        require(elections[_electionId].totalVotes > 0, "No votes cast yet");
        return _computeWinner(_electionId);
    }

    /**
     * @notice Check if a specific address has voted in an election
     * @param _electionId Target election ID
     * @param _voter      Address to check
     * @return bool True if address has already voted
     */
    function checkHasVoted(uint256 _electionId, address _voter)
        external
        view
        returns (bool)
    {
        return hasVoted[_electionId][_voter];
    }

    /**
     * @notice Returns full election info
     * @param _electionId Target election ID
     */
    function getElection(uint256 _electionId)
        external
        view
        electionExists(_electionId)
        returns (Election memory)
    {
        return elections[_electionId];
    }

    /**
     * @notice Returns all election IDs and names
     */
    function getAllElections()
        external
        view
        returns (uint256[] memory ids, string[] memory names, bool[] memory activeFlags)
    {
        ids         = new uint256[](electionCount);
        names       = new string[](electionCount);
        activeFlags = new bool[](electionCount);

        for (uint256 i = 1; i <= electionCount; i++) {
            ids[i - 1]         = elections[i].id;
            names[i - 1]       = elections[i].name;
            activeFlags[i - 1] = elections[i].isActive;
        }
    }

    // ─────────────────────────────────────────────
    //  INTERNAL HELPERS
    // ─────────────────────────────────────────────

    /// @dev Internal function to compute winner by highest vote count
    function _computeWinner(uint256 _electionId)
        internal
        view
        returns (uint256 winnerId, string memory winnerName, uint256 winnerVotes)
    {
        uint256 count = elections[_electionId].candidateCount;
        require(count > 0, "No candidates in this election");

        winnerId    = 1;
        winnerVotes = candidates[_electionId][1].voteCount;

        for (uint256 i = 2; i <= count; i++) {
            if (candidates[_electionId][i].voteCount > winnerVotes) {
                winnerVotes = candidates[_electionId][i].voteCount;
                winnerId    = i;
            }
        }

        winnerName = candidates[_electionId][winnerId].name;
    }
}
