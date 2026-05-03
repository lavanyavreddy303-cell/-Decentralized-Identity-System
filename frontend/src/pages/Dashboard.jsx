import { Link } from 'react-router-dom';
import { Shield, FileText, UserCheck, ChevronRight } from 'lucide-react';

export default function Dashboard() {
  const cards = [
    { title: 'Create Identity', desc: 'Securely anchor your identity on-chain.', icon: UserCheck, color: 'text-blue-600', bg: 'bg-blue-600/10', path: '/create' },
    { title: 'Verifiable Credentials', desc: 'Manage your verified digital documents.', icon: FileText, color: 'text-emerald-600', bg: 'bg-emerald-600/10', path: '/credentials' },
    { title: 'Identity Verification', desc: 'Verify third-party DIDs instantly.', icon: Shield, color: 'text-purple-600', bg: 'bg-purple-600/10', path: '/verify' },
  ];

  return (
    <div className="space-y-12">
      <div className="max-w-2xl">
        <h2 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Identity Dashboard</h2>
        <p className="text-xl text-slate-500 leading-relaxed">Welcome to your decentralized identity management portal. Secure, private, and verified.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {cards.map(card => (
          <Link key={card.title} to={card.path} className="fintech-card group">
            <div className={`w-14 h-14 ${card.bg} ${card.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
              <card.icon size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">{card.title}</h3>
            <p className="text-slate-500 mb-8">{card.desc}</p>
            <div className="flex items-center gap-2 text-blue-600 font-bold group-hover:gap-4 transition-all text-sm">
              Explore <ChevronRight size={18} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
