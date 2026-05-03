const express = require('express');
const { ethers } = require('ethers');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());

// --- CONFIGURATION ---
const PORT = 5000;
const RPC_URL = "http://127.0.0.1:8545";
const CONFIG_PATH = path.join(__dirname, 'config/contract-info.json');

// Global variables for contract
let contractAddress = "";
let contractABI = [];
let provider;
let wallet;
let contract;

// Function to initialize connection
const initBlockchain = async () => {
    try {
        if (!fs.existsSync(CONFIG_PATH)) {
            throw new Error("CONTRACT_MISSING");
        }

        const { address, abi } = JSON.parse(fs.readFileSync(CONFIG_PATH));
        contractAddress = address;
        contractABI = abi;

        provider = new ethers.JsonRpcProvider(RPC_URL);
        
        // Test connection
        await provider.getNetwork();

        // Using Hardhat's first default account private key
        wallet = new ethers.Wallet("0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80", provider);
        contract = new ethers.Contract(contractAddress, contractABI, wallet);
        
        console.log(`✅ Blockchain Connected. Contract: ${contractAddress}`);
        return { connected: true, status: "Connected" };
    } catch (error) {
        console.error("❌ Blockchain connection failed:", error.message);
        if (error.message === "CONTRACT_MISSING") {
            return { connected: false, status: "Deploy contract" };
        }
        return { connected: false, status: "Start Hardhat node" };
    }
};

// --- API ENDPOINTS ---

// Health Check
app.get('/api/health', async (req, res) => {
    const result = await initBlockchain();
    res.json({ 
        status: result.status,
        contract: contractAddress || "None"
    });
});

// Register DID
app.post('/api/did/register', async (req, res) => {
    try {
        const { did, publicKey } = req.body;
        if (!contract) await initBlockchain();
        
        console.log(`📝 Registering DID: ${did}`);
        const userAddress = did.split(':').pop();
        const tx = await contract.registerDID(userAddress, did);
        const receipt = await tx.wait();
        
        res.json({ 
            success: true, 
            txHash: receipt.hash,
            message: "DID successfully anchored to blockchain"
        });
    } catch (error) {
        console.error("Registration error:", error);
        res.status(500).json({ error: error.message });
    }
});

// Issue Credential
app.post('/api/credential/issue', async (req, res) => {
    try {
        const { did, name, credentialType, issuer, issueDate, expiryDate } = req.body;
        if (!contract) await initBlockchain();

        // Convert DID (did:ethr:0x...) to address
        const userAddress = did.split(':').pop();

        const credential = {
            name,
            ctype: credentialType,
            issuer,
            issueDate: Math.floor(new Date(issueDate).getTime() / 1000),
            expiryDate: Math.floor(new Date(expiryDate).getTime() / 1000)
        };

        console.log(`📄 Issuing Credential to: ${userAddress}`);
        const tx = await contract.issueCredential(userAddress, credential);
        await tx.wait();

        res.json({ 
            success: true, 
            credential: { ...req.body, id: Date.now() }
        });
    } catch (error) {
        console.error("Issuance error:", error);
        res.status(500).json({ error: error.message });
    }
});

// Get Credentials
app.get('/api/credentials', async (req, res) => {
    try {
        const { did } = req.query;
        if (!contract) await initBlockchain();

        const userAddress = did.split(':').pop();
        const rawCreds = await contract.getCredentials(userAddress);
        
        const credentials = rawCreds.map(c => ({
            name: c.name,
            credentialType: c.ctype,
            issuer: c.issuer,
            issueDate: new Date(Number(c.issueDate) * 1000).toISOString().split('T')[0],
            expiryDate: new Date(Number(c.expiryDate) * 1000).toISOString().split('T')[0]
        }));

        res.json({ success: true, credentials });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Verify Identity
app.post('/api/verify', async (req, res) => {
    try {
        const { did } = req.body;
        if (!contract) await initBlockchain();

        const userAddress = did.split(':').pop();
        const isValid = await contract.verifyDID(userAddress);

        res.json({ 
            success: true, 
            verified: isValid,
            message: isValid ? "Identity successfully verified on-chain" : "Identity not found on-chain"
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Audit Logs
app.get('/api/logs', async (req, res) => {
    try {
        if (!contract) await initBlockchain();
        const logs = await contract.getLogs();
        res.json({ success: true, logs });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, async () => {
    console.log(`🌍 DID Backend Bridge live at http://localhost:${PORT}`);
    await initBlockchain();
});
