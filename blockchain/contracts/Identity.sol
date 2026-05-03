// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract Identity {
    // Single source of truth for DIDs
    mapping(address => string) public dids;

    struct Credential {
        string name;
        string ctype;
        string issuer;
        uint256 issueDate;
        uint256 expiryDate;
    }

    // Storage for credentials linked to an address
    mapping(address => Credential[]) public credentials;

    // Logs for security center
    string[] public activityLogs;

    event DIDRegistered(address indexed user, string did);
    event CredentialIssued(address indexed user, string name, string ctype);

    function registerDID(address user, string memory did) external {
        require(bytes(dids[user]).length == 0, "DID already registered for this address");
        dids[user] = did;
        activityLogs.push(string(abi.encodePacked("DID Registered: ", did)));
        emit DIDRegistered(user, did);
    }

    function issueCredential(address user, Credential memory c) external {
        credentials[user].push(c);
        activityLogs.push(string(abi.encodePacked("Credential Issued: ", c.name, " to ", dids[user])));
        emit CredentialIssued(user, c.name, c.ctype);
    }

    function verifyDID(address user) external view returns (bool) {
        return bytes(dids[user]).length > 0;
    }

    function getCredentials(address user) external view returns (Credential[] memory) {
        return credentials[user];
    }

    function getLogs() external view returns (string[] memory) {
        return activityLogs;
    }
}
