import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function Landing() {
    const navigate = useNavigate();

    return (
        <div className="py-20 space-y-10">
            <h1 className="text-8xl font-black tracking-tighter leading-none glow-text">
                DECENTRALIZED<br />
                <span className="bg-gradient-to-r from-[#22D3EE] to-[#8B5CF6] bg-clip-text text-transparent">IDENTITY</span>
            </h1>
            <p className="text-2xl text-gray-400 max-w-2xl font-light leading-relaxed">
                The future of digital trust. Sovereign identity management powered by Ethereum and zero-knowledge principles.
            </p>
            <div className="pt-10">
                <button 
                    onClick={() => navigate('/generate')} 
                    className="neon-button flex items-center gap-4 text-lg px-12 py-6"
                >
                    GET STARTED <ChevronRight size={24} />
                </button>
            </div>
            
            <div className="grid grid-cols-3 gap-8 pt-24">
                {[
                    { label: 'Blockchain Registry', value: 'Immutable & Public' },
                    { label: 'Privacy Control', value: 'User Owned Keys' },
                    { label: 'Standard Compliant', value: 'W3C Verifiable' }
                ].map((stat, i) => (
                    <div key={i} className="border-l border-white/10 pl-8">
                        <span className="label-text">{stat.label}</span>
                        <p className="text-xl font-bold text-white tracking-tight">{stat.value}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
