import React, { useEffect } from 'react';
import { useDID } from '../context/DIDContext';
import { Shield, FileText, Calendar, User, Globe } from 'lucide-react';

export default function View() {
    const { state, refreshCredentials } = useDID();

    useEffect(() => {
        refreshCredentials();
    }, []);

    return (
        <div className="space-y-12">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-4xl font-black mb-4">IDENTITY VAULT</h2>
                    <p className="text-gray-400">Manage your collection of signed verifiable credentials.</p>
                </div>
                <div className="text-right">
                    <span className="label-text">Total Credentials</span>
                    <p className="text-4xl font-black text-[#22D3EE]">{state.credentials.length}</p>
                </div>
            </div>

            {state.credentials.length === 0 ? (
                <div className="cyber-card p-20 text-center space-y-6">
                    <FileText size={60} className="mx-auto text-gray-700" />
                    <p className="text-gray-500 font-bold uppercase tracking-widest">Vault is empty</p>
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-8">
                    {state.credentials.map((cred, i) => (
                        <div key={i} className="cyber-card p-8 relative overflow-hidden group hover:border-[#8B5CF6]/40 transition-all">
                            <div className="absolute -right-8 -top-8 text-white/5 group-hover:text-[#8B5CF6]/10 transition-colors">
                                <Shield size={160} />
                            </div>
                            
                            <div className="relative z-10 space-y-8">
                                <div className="flex justify-between items-start">
                                    <div className="p-3 bg-[#8B5CF6]/10 text-[#8B5CF6] rounded-xl">
                                        <FileText size={24} />
                                    </div>
                                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black rounded-full border border-emerald-500/20 uppercase tracking-widest">
                                        Verified
                                    </span>
                                </div>

                                <div>
                                    <h4 className="text-2xl font-black text-white leading-tight mb-2">{cred.credentialType}</h4>
                                    <div className="flex items-center gap-2 text-gray-500 text-sm">
                                        <Globe size={14} />
                                        <span>Issued by {cred.issuer}</span>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-white/5 grid grid-cols-2 gap-4">
                                    <div>
                                        <span className="label-text">Subject</span>
                                        <div className="flex items-center gap-2 text-white font-bold text-sm">
                                            <User size={14} className="text-[#22D3EE]" /> {cred.name}
                                        </div>
                                    </div>
                                    <div>
                                        <span className="label-text">Expiry</span>
                                        <div className="flex items-center gap-2 text-white font-bold text-sm">
                                            <Calendar size={14} className="text-[#8B5CF6]" /> {cred.expiryDate}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
