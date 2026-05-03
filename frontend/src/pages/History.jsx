import React from 'react';
import { useDID } from '../context/DIDContext';
import { Clock, Link as LinkIcon, FileCheck, ShieldCheck, ShieldAlert, Trash2 } from 'lucide-react';

// Map each action type to an icon and accent colour
const ACTION_CONFIG = {
    'DID Registered':      { icon: LinkIcon,     color: 'text-cyan-400',    bg: 'bg-cyan-400/10',    border: 'border-cyan-400/20' },
    'Credential Issued':   { icon: FileCheck,    color: 'text-violet-400',  bg: 'bg-violet-400/10',  border: 'border-violet-400/20' },
    'Identity Verified':   { icon: ShieldCheck,  color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20' },
    'Verification Failed': { icon: ShieldAlert,  color: 'text-rose-400',    bg: 'bg-rose-400/10',    border: 'border-rose-400/20' },
};

const DEFAULT_CONFIG = { icon: Clock, color: 'text-gray-400', bg: 'bg-gray-400/10', border: 'border-gray-400/20' };

function formatTime(iso) {
    try {
        const d = new Date(iso);
        if (isNaN(d)) return '--:--';
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch { return '--:--'; }
}

function formatDate(iso) {
    try {
        const d = new Date(iso);
        if (isNaN(d)) return 'Unknown date';
        return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
    } catch { return 'Unknown date'; }
}

export default function History() {
    const { state, updateState } = useDID();
    // Safe guard: filter out any malformed entries that could crash .map()
    const history = (state.history || []).filter(
        entry => entry && typeof entry.action === 'string'
    );

    const clearHistory = () => {
        updateState({ history: [] });
    };

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="flex justify-between items-end mb-12">
                <div>
                    <h2 className="text-4xl font-black mb-2 uppercase italic tracking-tighter">
                        Activity History
                    </h2>
                    <p className="text-gray-400 text-sm">
                        A chronological log of all identity actions in this session.
                    </p>
                </div>
                {history.length > 0 && (
                    <button
                        onClick={clearHistory}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-black uppercase tracking-widest text-gray-500 hover:text-rose-400 hover:border-rose-400/30 transition-all"
                    >
                        <Trash2 size={14} />
                        Clear
                    </button>
                )}
            </div>

            {/* Empty state */}
            {history.length === 0 ? (
                <div className="cyber-card p-16 text-center space-y-4">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-white/5 flex items-center justify-center text-gray-600">
                        <Clock size={28} />
                    </div>
                    <p className="text-gray-600 font-mono text-sm uppercase tracking-widest">
                        No activity recorded yet
                    </p>
                    <p className="text-gray-700 text-xs">
                        Actions like DID registration, credential issuance, and verification will appear here.
                    </p>
                </div>
            ) : (
                <div className="relative">
                    {/* Vertical timeline line */}
                    <div className="absolute left-[22px] top-0 bottom-0 w-px bg-white/5" />

                    <div className="space-y-4">
                        {history.map((entry, index) => {
                            const config = ACTION_CONFIG[entry.action] || DEFAULT_CONFIG;
                            const Icon = config.icon;

                            return (
                                <div
                                    key={entry.id}
                                    className="relative flex gap-6 pl-2 animate-in slide-in-from-left-4 duration-300"
                                    style={{ animationDelay: `${index * 50}ms` }}
                                >
                                    {/* Timeline dot */}
                                    <div className={`relative z-10 w-11 h-11 shrink-0 rounded-2xl flex items-center justify-center border ${config.bg} ${config.border}`}>
                                        <Icon size={18} className={config.color} />
                                    </div>

                                    {/* Card */}
                                    <div className="flex-1 cyber-card px-6 py-5 flex items-center justify-between gap-4 hover:bg-white/5 transition-colors">
                                        <div className="space-y-1">
                                            <p className={`font-black text-sm uppercase tracking-widest ${config.color}`}>
                                                {entry.action}
                                            </p>
                                            {entry.details && (
                                                <p className="font-mono text-xs text-gray-500 truncate max-w-xs">
                                                    {entry.details}
                                                </p>
                                            )}
                                        </div>

                                        <div className="text-right shrink-0">
                                            <p className="text-white font-black text-sm tabular-nums">
                                                {formatTime(entry.timestamp)}
                                            </p>
                                            <p className="text-gray-600 text-[10px] font-mono uppercase">
                                                {formatDate(entry.timestamp)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Summary footer */}
                    <div className="mt-8 p-4 rounded-2xl bg-white/3 border border-white/5 flex justify-between text-[10px] font-black uppercase tracking-widest text-gray-600">
                        <span>{history.length} event{history.length !== 1 ? 's' : ''} recorded</span>
                        <span>Session Only · Clears on New DID</span>
                    </div>
                </div>
            )}
        </div>
    );
}
