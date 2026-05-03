import React from 'react';
import { useDID } from '../context/DIDContext';

export default function BlockchainStatus() {
    const { state } = useDID();
    const isLive = state.blockchainStatus === 'Connected';

    return (
        <div className="flex items-center justify-center gap-2 px-4 py-2 bg-black/20 rounded-full border border-white/5">
            <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(52,211,153,0.5)]' : 'bg-rose-500'}`}></div>
            <span className={`text-[10px] font-black uppercase tracking-widest ${isLive ? 'text-emerald-400' : 'text-rose-500'}`}>
                {state.blockchainStatus}
            </span>
        </div>
    );
}
