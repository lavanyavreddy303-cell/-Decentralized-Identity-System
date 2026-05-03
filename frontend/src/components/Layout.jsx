import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Key, Link as LinkIcon, FileCheck, Search, Activity, Shield, Clock } from 'lucide-react';
import BlockchainStatus from './BlockchainStatus';
import { useDID } from '../context/DIDContext';

export default function Layout({ children }) {
    const location = useLocation();
    const { state } = useDID();

    const historyCount = (state.history || []).length;

    const menuItems = [
        { name: 'Identity', path: '/generate', icon: Key, locked: false },
        { name: 'Register', path: '/register', icon: LinkIcon, locked: !state.did },
        { name: 'Issue', path: '/issue', icon: FileCheck, locked: !state.isRegistered },
        { name: 'View', path: '/view', icon: Shield, locked: !state.isRegistered },
        { name: 'Verify', path: '/verify', icon: Search, locked: !state.isRegistered },
        { name: 'Security', path: '/security', icon: Activity, locked: false },
        { name: 'History', path: '/history', icon: Clock, locked: false, badge: historyCount },
    ];

    return (
        <div className="min-h-screen flex">
            {/* Sidebar */}
            <aside className="w-72 bg-[#111A2E] border-r border-white/5 p-8 flex flex-col fixed h-full z-20">
                <Link to="/" className="mb-12 flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-[#8B5CF6] to-[#22D3EE] rounded-xl flex items-center justify-center text-white font-black shadow-lg">D</div>
                    <span className="text-xl font-black tracking-tighter text-white">DID SYSTEM</span>
                </Link>

                <nav className="space-y-2 flex-1">
                    {menuItems.map((item) => (
                        <Link
                            key={item.name}
                            to={item.locked ? '#' : item.path}
                            className={`flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${
                                location.pathname === item.path
                                    ? 'bg-[#8B5CF6]/10 text-[#22D3EE] border border-[#22D3EE]/20'
                                    : item.locked 
                                        ? 'text-gray-600 cursor-not-allowed opacity-50' 
                                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                            }`}
                        >
                            <item.icon size={18} />
                            <span className="font-bold text-[11px] uppercase tracking-widest flex-1">{item.name}</span>
                            {item.badge > 0 && (
                                <span className="text-[9px] font-black bg-[#8B5CF6]/20 text-[#A78BFA] border border-[#8B5CF6]/30 rounded-full px-2 py-0.5 min-w-[20px] text-center">
                                    {item.badge}
                                </span>
                            )}
                        </Link>
                    ))}
                </nav>

                <div className="mt-auto">
                    <BlockchainStatus />
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-72 p-16 relative">
                <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20 overflow-hidden">
                    <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#8B5CF6]/20 blur-[120px] rounded-full animate-pulse-slow"></div>
                    <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-[#22D3EE]/20 blur-[120px] rounded-full animate-pulse-slow" style={{ animationDelay: '4s' }}></div>
                </div>
                <div className="relative z-10 max-w-5xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
