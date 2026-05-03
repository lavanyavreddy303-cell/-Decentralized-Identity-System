import React, { useState } from 'react';
import { useDID } from '../context/DIDContext';
import { useNavigate } from 'react-router-dom';
import { Key, Copy, CheckCircle, RefreshCcw } from 'lucide-react';
import { ethers } from 'ethers';

export default function Generate() {
    const { state, updateState } = useDID();
    const navigate = useNavigate();
    const [copied, setCopied] = useState(false);

    const generateNewIdentity = () => {
        const wallet = ethers.Wallet.createRandom();
        updateState({
            did: `did:ethr:${wallet.address}`,
            publicKey: wallet.publicKey,
            privateKey: wallet.privateKey,
            isRegistered: false
        });
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="max-w-3xl">
            <div className="mb-12">
                <h2 className="text-4xl font-black mb-4">IDENTITY INITIALIZATION</h2>
                <p className="text-gray-400">Generate your cryptographic keys. This happens entirely in your browser.</p>
            </div>

            <div className="cyber-card p-10 space-y-8">
                {!state.did ? (
                    <div className="text-center py-10 space-y-6">
                        <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto text-gray-500">
                            <Key size={40} />
                        </div>
                        <p className="text-gray-400">No identity detected in current session.</p>
                        <button onClick={generateNewIdentity} className="neon-button">GENERATE IDENTITY</button>
                    </div>
                ) : (
                    <>
                        <div className="space-y-6">
                            <div>
                                <label className="label-text">Decentralized Identifier (DID)</label>
                                <div className="flex gap-4">
                                    <div className="input-field flex-1 text-sm">{state.did}</div>
                                    <button onClick={() => copyToClipboard(state.did)} className="p-4 bg-white/5 rounded-xl hover:bg-white/10 text-gray-400">
                                        {copied ? <CheckCircle className="text-emerald-400" /> : <Copy />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="label-text">Public Key</label>
                                <div className="input-field text-[10px] break-all opacity-70">{state.publicKey}</div>
                            </div>

                            <div>
                                <label className="label-text">Private Key (Masked for Security)</label>
                                <div className="input-field text-sm font-mono tracking-widest">
                                    ••••••••••••••••••••••••••••••••••••••••••••••••
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 flex gap-4">
                            <button onClick={generateNewIdentity} className="flex-1 bg-white/5 hover:bg-white/10 text-gray-400 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all">
                                <RefreshCcw size={16} /> RESET KEYS
                            </button>
                            <button onClick={() => navigate('/register')} className="neon-button flex-1">
                                PROCEED TO REGISTRATION
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
