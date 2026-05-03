import React, { useState } from 'react';
import { useDID } from '../context/DIDContext';
import { useNavigate } from 'react-router-dom';
import { ethers } from 'ethers';
import { Link as LinkIcon, Loader2, CheckCircle, ArrowRight, ShieldAlert, Wallet } from 'lucide-react';
import contractInfo from '../config/contract-info.json';

export default function Register() {
    const { state, updateState, connectWallet, signer, addHistory } = useDID();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [txHash, setTxHash] = useState('');
    const [error, setError] = useState('');

    const handleConnect = async () => {
        setLoading(true);
        await connectWallet();
        setLoading(false);
    };

    const handleRegister = async () => {
        if (!signer) {
            setError("Please connect your wallet first.");
            return;
        }

        // Task: Validate contract address before transaction
        if (!ethers.isAddress(contractInfo.address)) {
            setError("Invalid contract address. Please redeploy.");
            alert("Error: Contract address is invalid.");
            return;
        }

        setLoading(true);
        setError('');
        try {
            console.log(`📡 Initializing contract at: ${contractInfo.address}`);
            const contract = new ethers.Contract(contractInfo.address, contractInfo.abi, signer);
            
            console.log(`📝 Registering DID on-chain: ${state.did}`);
            const userAddress = state.did.split(':').pop();
            
            // Task: Wrap contract calls in try/catch and await confirmation
            console.log("⏳ Sending transaction to MetaMask...");
            const tx = await contract.registerDID(userAddress, state.did);
            
            console.log(`⛓️ Transaction sent! Hash: ${tx.hash}`);
            console.log("⌛ Waiting for block confirmation...");
            const receipt = await tx.wait();
            
            console.log("✅ Transaction confirmed in block:", receipt.blockNumber);
            updateState({ isRegistered: true });
            setTxHash(receipt.hash);
            addHistory('DID Registered', `Tx: ${receipt.hash.slice(0, 10)}...`);
        } catch (e) {
            console.error("❌ Registration error:", e);
            // Task: Show detailed failure messages
            const errorMessage = e.reason || e.data?.message || e.message || "Blockchain transaction failed.";
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    if (!state.did) {
        return (
            <div className="py-20 text-center">
                <ShieldAlert size={60} className="mx-auto text-rose-500 mb-6" />
                <h2 className="text-3xl font-black mb-4">IDENTITY REQUIRED</h2>
                <p className="text-gray-400 mb-10">You must generate a DID before registering on the blockchain.</p>
                <button onClick={() => navigate('/generate')} className="neon-button">GO TO GENERATE</button>
            </div>
        );
    }

    return (
        <div className="max-w-3xl">
            <div className="mb-12">
                <h2 className="text-4xl font-black mb-4">BLOCKCHAIN REGISTRATION</h2>
                <p className="text-gray-400">Anchor your identity to the immutable ledger to enable verifiable credential issuance.</p>
            </div>

            <div className="cyber-card p-12 text-center space-y-8">
                {!state.isRegistered ? (
                    <>
                        <div className="p-8 bg-[#0B1220]/50 rounded-3xl border border-white/5 font-mono text-sm break-all text-[#22D3EE]">
                            {state.did}
                        </div>

                        {state.networkError && (
                            <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl text-xs font-bold flex items-center gap-3 justify-center italic">
                                <ShieldAlert size={14} /> {state.networkError}
                            </div>
                        )}

                        {!state.walletAddress ? (
                            <button 
                                onClick={handleConnect}
                                disabled={loading}
                                className="w-full py-6 bg-white/5 border border-white/10 rounded-3xl hover:bg-white/10 transition-all flex items-center justify-center gap-4 text-sm font-black uppercase tracking-widest text-gray-400 hover:text-white"
                            >
                                {loading ? <Loader2 className="animate-spin" /> : <Wallet size={18} />}
                                {loading ? 'CONNECTING...' : 'CONNECT METAMASK WALLET'}
                            </button>
                        ) : (
                            <div className="flex flex-col gap-4">
                                <div className="flex items-center justify-between p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400/70">Wallet Connected</span>
                                    </div>
                                    <span className="font-mono text-[10px] text-gray-500">{state.walletAddress.slice(0,6)}...{state.walletAddress.slice(-4)}</span>
                                </div>

                                {error && (
                                    <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl text-sm font-bold flex items-center gap-3 justify-center">
                                        <ShieldAlert size={16} /> {error}
                                    </div>
                                )}

                                <button 
                                    onClick={handleRegister} 
                                    disabled={loading || state.networkError}
                                    className="neon-button w-full py-6 flex items-center justify-center gap-4"
                                >
                                    {loading ? <Loader2 className="animate-spin" /> : <LinkIcon />}
                                    {loading ? 'ANCHORING TO CHAIN...' : 'REGISTER ON PROTOCOL'}
                                </button>
                            </div>
                        )}

                        {state.blockchainStatus !== 'Connected' && !state.networkError && (
                            <p className="text-rose-500 text-[10px] font-black tracking-widest uppercase">
                                Backend Bridge: {state.blockchainStatus}
                            </p>
                        )}
                    </>
                ) : (
                    <div className="space-y-8 animate-in zoom-in duration-500">
                        <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                            <CheckCircle size={40} />
                        </div>
                        <h3 className="text-2xl font-black text-white uppercase">Identity Verified on-chain</h3>
                        <div className="space-y-4">
                            <label className="label-text">Transaction Hash</label>
                            <div className="bg-black/40 p-4 rounded-xl font-mono text-[10px] text-gray-500 break-all border border-white/5">
                                {txHash || 'Confirmed'}
                            </div>
                        </div>
                        <button onClick={() => navigate('/issue')} className="neon-button w-full flex items-center justify-center gap-4">
                            PROCEED TO ISSUANCE <ArrowRight />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
