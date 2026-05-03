import React, { useEffect } from 'react';
import { useDID } from '../context/DIDContext';
import { Activity, Terminal, Shield, Key, Database, RefreshCw } from 'lucide-react';

export default function Security() {
    const { state, refreshLogs } = useDID();

    useEffect(() => {
        refreshLogs();
    }, []);

    return (
        <div className="space-y-12">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-4xl font-black mb-4 uppercase italic tracking-tighter">Security Center</h2>
                    <p className="text-gray-400">System metrics and immutable activity logs from the protocol registry.</p>
                </div>
                <button onClick={refreshLogs} className="p-4 bg-white/5 rounded-2xl hover:bg-white/10 text-cyan-400 transition-all">
                    <RefreshCw size={20} />
                </button>
            </div>

            <div className="grid grid-cols-3 gap-6">
                {[
                    { label: 'DID Protocol', value: 'v1.0.4', icon: Shield },
                    { label: 'Registry Mode', value: 'Production', icon: Database },
                    { label: 'Auth Status', value: state.isRegistered ? 'Registered' : 'Anonymous', icon: Key }
                ].map((stat, i) => (
                    <div key={i} className="cyber-card p-6 flex items-center gap-6">
                        <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-gray-500">
                            <stat.icon size={20} />
                        </div>
                        <div>
                            <span className="label-text">{stat.label}</span>
                            <p className="font-black text-white">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="space-y-6">
                <div className="flex items-center gap-3">
                    <Terminal size={18} className="text-[#8B5CF6]" />
                    <h3 className="text-sm font-black uppercase tracking-widest text-gray-400">Protocol Audit Log</h3>
                </div>

                <div className="space-y-4">
                    {state.logs.length === 0 ? (
                        <div className="p-12 text-center text-gray-600 font-mono text-sm uppercase tracking-widest border border-white/5 rounded-3xl">
                            No logs found in registry
                        </div>
                    ) : (
                        state.logs.map((log, i) => (
                            <div key={i} className="cyber-card p-6 flex justify-between items-center group hover:bg-[#8B5CF6]/5 transition-all">
                                <div className="flex items-center gap-6">
                                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-gray-600 group-hover:text-[#22D3EE] transition-colors">
                                        <Activity size={16} />
                                    </div>
                                    <span className="font-mono text-sm text-gray-300">{log}</span>
                                </div>
                                <span className="text-[9px] font-black uppercase tracking-widest px-3 py-1 bg-white/5 rounded-full text-gray-600">
                                    Event_Confirmed
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
