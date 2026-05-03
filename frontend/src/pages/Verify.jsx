import React, { useState } from 'react';
import { useDID } from '../context/DIDContext';
import axios from 'axios';
import { Search, Loader2, CheckCircle, XCircle, ShieldCheck } from 'lucide-react';

export default function Verify() {
    const { state, API_BASE, addHistory } = useDID();
    const [searchDid, setSearchDid] = useState(state.did || '');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    const handleVerify = async (e) => {
        e.preventDefault();
        setLoading(true);
        setResult(null);
        try {
            const res = await axios.post(`${API_BASE}/verify`, { did: searchDid });
            setResult(res.data);
            if (res.data.verified) {
                addHistory('Identity Verified', searchDid.slice(0, 20) + '...');
            } else {
                addHistory('Verification Failed', searchDid.slice(0, 20) + '...');
            }
        } catch (e) {
            alert("Verification failed. Protocol not reachable.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto">
            <div className="mb-12 text-center">
                <h2 className="text-4xl font-black mb-4">VERIFICATION CENTER</h2>
                <p className="text-gray-400">Query the blockchain registry to verify any Decentralized Identifier (DID).</p>
            </div>

            <div className="cyber-card p-12">
                <form onSubmit={handleVerify} className="space-y-8">
                    <div className="relative">
                        <label className="label-text">Target DID</label>
                        <input 
                            type="text" required
                            className="input-field w-full pr-16"
                            placeholder="did:ethr:0x..."
                            value={searchDid}
                            onChange={(e) => setSearchDid(e.target.value)}
                        />
                        <button 
                            type="submit"
                            disabled={loading}
                            className="absolute right-4 bottom-3 p-3 text-cyan-400 hover:text-cyan-300 transition-colors"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : <Search />}
                        </button>
                    </div>

                    {result && (
                        <div className={`p-10 rounded-3xl border animate-in zoom-in duration-500 flex flex-col items-center gap-6 text-center ${
                            result.verified 
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                                : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                        }`}>
                            {result.verified ? <CheckCircle size={60} /> : <XCircle size={60} />}
                            <div>
                                <h3 className="text-3xl font-black uppercase tracking-tighter mb-2">
                                    {result.verified ? 'Verified Identity' : 'Invalid Identity'}
                                </h3>
                                <p className="opacity-70 text-sm font-bold uppercase tracking-widest">{result.message}</p>
                            </div>
                            
                            {result.verified && (
                                <div className="pt-4 flex gap-2">
                                    <ShieldCheck size={16} />
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Blockchain Attestation Confirmed</span>
                                </div>
                            )}
                        </div>
                    )}
                </form>
            </div>
            
            <div className="mt-12 p-8 bg-white/5 rounded-3xl border border-white/5 text-sm text-gray-500 leading-relaxed">
                <p><strong>How it works:</strong> The verification engine performs a read-only query to the deployed Identity Protocol smart contract. It resolves the provided DID into its underlying blockchain address and checks if a record exists in the global registry mapping.</p>
            </div>
        </div>
    );
}
