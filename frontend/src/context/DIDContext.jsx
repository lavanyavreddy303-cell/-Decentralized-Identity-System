import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { ethers } from 'ethers';
import contractInfo from '../config/contract-info.json';
import { address as contractAddress } from '../contractAddress.json';

const DIDContext = createContext();

export const useDID = () => useContext(DIDContext);

const API_BASE = "/api";

export const DIDProvider = ({ children }) => {
    const [state, setState] = useState(() => {
        const saved = localStorage.getItem('did_session');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                // Defensive: old sessions may not have a history field
                return { ...parsed, history: Array.isArray(parsed.history) ? parsed.history : [] };
            } catch {
                // Corrupted localStorage — start fresh
                localStorage.removeItem('did_session');
            }
        }
        return {
            did: '',
            publicKey: '',
            privateKey: '',
            isRegistered: false,
            credentials: [],
            logs: [],
            history: [],
            blockchainStatus: 'Checking...',
            walletAddress: '',
            networkError: ''
        };
    });

    const [signer, setSigner] = useState(null);
    const [provider, setProvider] = useState(null);

    useEffect(() => {
        localStorage.setItem('did_session', JSON.stringify(state));
    }, [state]);

    const checkConnection = async () => {
        try {
            const res = await axios.get(`${API_BASE}/health`);
            setState(prev => ({ ...prev, blockchainStatus: res.data.status }));
        } catch (e) {
            setState(prev => ({ ...prev, blockchainStatus: 'Not reachable' }));
        }
    };

    const connectWallet = async () => {
        if (!window.ethereum) {
            setState(prev => ({ ...prev, networkError: 'MetaMask not found' }));
            return null;
        }

        try {
            console.log("🔗 Connecting to MetaMask...");
            const browserProvider = new ethers.BrowserProvider(window.ethereum);
            const accounts = await browserProvider.send("eth_requestAccounts", []);
            const signerInstance = await browserProvider.getSigner();

            setProvider(browserProvider);
            setSigner(signerInstance);

            const address = accounts[0];
            console.log(`👤 Connected Account: ${address}`);

            // Task: Validate contract address
            console.log(`📜 Using Contract Address: ${contractAddress}`);
            if (!ethers.isAddress(contractAddress)) {
                const error = "CRITICAL: Invalid contract address detected!";
                console.error(error);
                setState(prev => ({ ...prev, networkError: error }));
                alert(error);
                return null;
            }

            setState(prev => ({
                ...prev,
                walletAddress: address,
                networkError: ''
            }));

            // Auto-reload on network change
            window.ethereum.on("chainChanged", () => {
                console.log("🔄 Network changed, reloading...");
                window.location.reload();
            });

            // Task: Ensure correct network (Hardhat localhost: 31337)
            const chainIdHex = await window.ethereum.request({
                method: "eth_chainId",
            });

            const chainId = parseInt(chainIdHex, 16);
            console.log(`🌐 Current Chain ID: ${chainId}`);

            if (chainId !== 31337 && chainId !== 1337) {
                const error = 'Please connect to Localhost 8545 (Chain ID 31337) in MetaMask.';
                setState(prev => ({ ...prev, networkError: error }));
                
                // Prompt user to switch network
                try {
                    await window.ethereum.request({
                        method: 'wallet_switchEthereumChain',
                        params: [{ chainId: '0x7a69' }], // 31337 in hex
                    });
                } catch (switchError) {
                    console.error("Could not switch network automatically:", switchError);
                }
            } else {
                setState(prev => ({ ...prev, networkError: '' }));
            }

            return signerInstance;
        } catch (error) {
            console.error("❌ Wallet connection failed:", error);
            setState(prev => ({ ...prev, networkError: error.message }));
            return null;
        }
    };

    // Auto-reconnect on mount
    useEffect(() => {
        const init = async () => {
            if (window.ethereum && state.walletAddress) {
                const accounts = await window.ethereum.request({ method: 'eth_accounts' });
                if (accounts.length > 0) {
                    await connectWallet();
                }
            }
        };
        init();
        checkConnection();
        const interval = setInterval(checkConnection, 10000);
        return () => clearInterval(interval);
    }, []);

    // Monitor account changes
    useEffect(() => {
        if (window.ethereum) {
            const handleAccountsChanged = async (accounts) => {
                if (accounts.length > 0) {
                    await connectWallet();
                } else {
                    setState(prev => ({ ...prev, walletAddress: '', isRegistered: false }));
                    setSigner(null);
                }
            };

            window.ethereum.on('accountsChanged', handleAccountsChanged);

            return () => {
                window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
            };
        }
    }, []);

    const updateState = (updates) => {
        setState(prev => ({ ...prev, ...updates }));
    };

    // Appends a timestamped entry to the session history
    const addHistory = (action, details = '') => {
        try {
            const entry = {
                id: Date.now(),
                action,
                details: details || '',
                timestamp: new Date().toISOString(),
            };
            setState(prev => ({
                ...prev,
                // Safe spread: guard against undefined/null history from old sessions
                history: [entry, ...(Array.isArray(prev.history) ? prev.history : [])]
            }));
        } catch (err) {
            console.error('addHistory failed silently:', err);
        }
    };

    const value = {
        state,
        updateState,
        addHistory,
        API_BASE,
        signer,
        provider,
        connectWallet,
        refreshLogs: async () => {
            try {
                const res = await axios.get(`${API_BASE}/logs`);
                updateState({ logs: res.data.logs });
            } catch (e) { console.error("Failed to fetch logs", e); }
        },
        refreshCredentials: async () => {
            if (!state.did) return;
            try {
                const res = await axios.get(`${API_BASE}/credentials?did=${state.did}`);
                updateState({ credentials: res.data.credentials });
            } catch (e) { console.error("Failed to fetch credentials", e); }
        }
    };

    return (
        <DIDContext.Provider value={value}>
            {children}
        </DIDContext.Provider>
    );
};
