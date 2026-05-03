import React, { useState } from 'react';
import { useDID } from '../context/DIDContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FileCheck, Loader2, Sparkles, CheckCircle } from 'lucide-react';

export default function Issue() {
    const { state, API_BASE, refreshCredentials, addHistory } = useDID();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        credentialType: 'Standard Identification',
        issuer: 'DID Protocol Auth',
        issueDate: new Date().toISOString().split('T')[0],
        expiryDate: new Date(new Date().setFullYear(new Date().getFullYear() + 5)).toISOString().split('T')[0],
    });

    const handleIssue = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post(`${API_BASE}/credential/issue`, { 
                did: state.did,
                ...formData
            });
            await refreshCredentials();
            addHistory('Credential Issued', formData.credentialType);
            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                navigate('/view');
            }, 2000);
        } catch (e) {
            console.error(e);
            alert("Failed to issue credential");
        } finally {
            setLoading(false);
        }
    };

    if (!state.isRegistered) {
        return (
            <div className="py-20 text-center">
                <h2 className="text-3xl font-black mb-4 uppercase">Registration Required</h2>
                <p className="text-gray-400 mb-10">You must anchor your DID to the blockchain before receiving credentials.</p>
                <button onClick={() => navigate('/register')} className="neon-button">GO TO REGISTER</button>
            </div>
        );
    }

    return (
        <div className="max-w-3xl">
            <div className="mb-12">
                <h2 className="text-4xl font-black mb-4">CREDENTIAL ISSUANCE</h2>
                <p className="text-gray-400">Request a signed verifiable credential from the protocol authority.</p>
            </div>

            <div className="cyber-card p-12">
                {success ? (
                    <div className="text-center py-10 space-y-6 animate-in zoom-in duration-500">
                        <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                            <CheckCircle size={40} />
                        </div>
                        <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Credential Issued!</h3>
                        <p className="text-gray-400">Storing verifiable signature in decentralized storage...</p>
                    </div>
                ) : (
                    <form onSubmit={handleIssue} className="space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="col-span-2">
                                <label className="label-text">Full Legal Name</label>
                                <input 
                                    type="text" required
                                    className="input-field w-full"
                                    placeholder="e.g. Satoshi Nakamoto"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="label-text">Credential Type</label>
                                <select 
                                    className="input-field w-full appearance-none"
                                    value={formData.credentialType}
                                    onChange={(e) => setFormData({...formData, credentialType: e.target.value})}
                                >
                                    <option>Standard Identification</option>
                                    <option>Citizenship Passport</option>
                                    <option>Professional License</option>
                                </select>
                            </div>
                            <div>
                                <label className="label-text">Issuer Authority</label>
                                <input 
                                    type="text" readOnly
                                    className="input-field w-full opacity-50"
                                    value={formData.issuer}
                                />
                            </div>
                            <div>
                                <label className="label-text">Issue Date</label>
                                <input 
                                    type="date" required
                                    className="input-field w-full"
                                    value={formData.issueDate}
                                    onChange={(e) => setFormData({...formData, issueDate: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="label-text">Expiry Date</label>
                                <input 
                                    type="date" required
                                    className="input-field w-full"
                                    value={formData.expiryDate}
                                    onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
                                />
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="neon-button w-full mt-6 flex items-center justify-center gap-4 py-6"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
                            {loading ? 'GENERATING SIGNATURE...' : 'REQUEST CREDENTIAL'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
