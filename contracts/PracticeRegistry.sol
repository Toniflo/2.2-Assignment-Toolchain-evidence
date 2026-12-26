// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title PracticeRegistry - Simple on-chain record registry for ITLBT801 Assignment 2.2
contract PracticeRegistry {
    address public owner;

    struct Record {
        bytes32 dataHash;
        address submittedBy;
        uint256 timestamp;
        bool exists;
    }

    mapping(string => Record) private records;

    event RecordRegistered(string indexed recordId, bytes32 dataHash, address indexed submittedBy, uint256 timestamp);

    modifier onlyOwner() {
        require(msg.sender == owner, "PracticeRegistry: caller is not the owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function registerRecord(string calldata recordId, bytes32 dataHash) external onlyOwner {
        require(bytes(recordId).length > 0, "PracticeRegistry: empty recordId");
        require(!records[recordId].exists, "PracticeRegistry: record already exists");

        records[recordId] = Record({
            dataHash: dataHash,
            submittedBy: msg.sender,
            timestamp: block.timestamp,
            exists: true
        });

        emit RecordRegistered(recordId, dataHash, msg.sender, block.timestamp);
    }

    function verifyRecord(string calldata recordId, bytes32 dataHash) external view returns (bool) {
        if (!records[recordId].exists) return false;
        return records[recordId].dataHash == dataHash;
    }

    function getRecord(string calldata recordId)
        external
        view
        returns (bytes32 dataHash, address submittedBy, uint256 timestamp, bool exists)
    {
        Record memory r = records[recordId];
        return (r.dataHash, r.submittedBy, r.timestamp, r.exists);
    }
}
